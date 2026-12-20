import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

os.environ['DATABASE_URL'] = 'sqlite+pysqlite:///:memory:'
os.environ['JWT_SECRET'] = 'test-secret'
os.environ['GEMINI_API_KEY'] = ''

from app.db.session import Base, get_db
from app.main import app
from app.models.entities import Space, Subject, Chapter, Topic

engine = create_engine(os.environ['DATABASE_URL'], connect_args={'check_same_thread': False}, poolclass=StaticPool)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(autouse=True)
def setup_db():
    app.dependency_overrides[get_db] = override_get_db
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    app.dependency_overrides.clear()


def make_client():
    return TestClient(app)


def auth_client(email='a@example.com'):
    c = make_client()
    r = c.post('/api/auth/register', json={'email': email, 'password': 'password123', 'name': 'A', 'timezone': 'UTC'})
    assert r.status_code == 200, r.text
    return c


def test_health():
    r = make_client().get('/health')
    assert r.status_code == 200
    assert r.json()['status'] == 'ok'


def test_register_login_me_logout():
    c = make_client()
    r = c.post('/api/auth/register', json={'email': 'u1@example.com', 'password': 'password123', 'name': 'U1', 'timezone': 'Asia/Kolkata'})
    assert r.status_code == 200
    assert r.json()['email'] == 'u1@example.com'
    r = c.get('/api/me')
    assert r.status_code == 200
    r = c.post('/api/auth/logout')
    assert r.status_code == 200
    assert c.get('/api/me').status_code == 401


def test_login_wrong_password():
    auth_client('u2@example.com')
    c2 = make_client()
    r = c2.post('/api/auth/login', json={'email': 'u2@example.com', 'password': 'wrongpass'})
    assert r.status_code == 401


def test_space_crud_and_empty_first():
    c = auth_client('s1@example.com')
    r = c.get('/api/spaces')
    assert r.status_code == 200 and r.json() == []
    r = c.post('/api/spaces', json={'name': 'My Space', 'description': 'desc'})
    assert r.status_code == 200
    space = r.json()
    assert space['name'] == 'My Space'
    assert len(c.get('/api/spaces').json()) == 1
    r = c.patch(f"/api/spaces/{space['id']}", json={'name': 'Renamed', 'description': ''})
    assert r.status_code == 200 and r.json()['name'] == 'Renamed'
    assert c.delete(f"/api/spaces/{space['id']}").status_code == 200
    assert c.get('/api/spaces').json() == []


def test_tree_crud_reorder_bulk():
    c = auth_client('t1@example.com')
    space = c.post('/api/spaces', json={'name': 'S', 'description': ''}).json()
    subj = c.post(f"/api/spaces/{space['id']}/subjects", json={'name': 'Math'}).json()
    ch1 = c.post(f"/api/subjects/{subj['id']}/chapters", json={'name': 'Ch1'}).json()
    ch2 = c.post(f"/api/subjects/{subj['id']}/chapters", json={'name': 'Ch2'}).json()
    r = c.post(f"/api/subjects/{subj['id']}/chapters/reorder", json={'ordered_ids': [ch2['id'], ch1['id']]})
    assert r.status_code == 200
    chs = c.get(f"/api/subjects/{subj['id']}/chapters").json()
    assert [x['name'] for x in chs] == ['Ch2', 'Ch1']
    assert [x['position'] for x in chs] == [0, 1]
    r = c.post(f"/api/chapters/{ch1['id']}/topics/bulk", json={'text': 'Topic A\nTopic B\n\nTopic C'})
    assert r.status_code == 200 and r.json()['created'] == 3
    topics = c.get(f"/api/chapters/{ch1['id']}/topics").json()
    assert [t['name'] for t in topics] == ['Topic A', 'Topic B', 'Topic C']
    ids = [t['id'] for t in topics]
    r = c.post(f"/api/chapters/{ch1['id']}/topics/reorder", json={'ordered_ids': [ids[2], ids[0], ids[1]]})
    assert r.status_code == 200
    topics2 = c.get(f"/api/chapters/{ch1['id']}/topics").json()
    assert [t['name'] for t in topics2] == ['Topic C', 'Topic A', 'Topic B']


def test_tenant_isolation():
    a = auth_client('a@a.com')
    b = auth_client('b@b.com')
    space = a.post('/api/spaces', json={'name': 'A space', 'description': ''}).json()
    assert b.get(f"/api/spaces/{space['id']}").status_code == 404
    assert b.get('/api/spaces').json() == []
    assert b.post(f"/api/spaces/{space['id']}/subjects", json={'name': 'X'}).status_code == 404
    assert b.delete(f"/api/spaces/{space['id']}").status_code == 404
    assert len(a.get('/api/spaces').json()) == 1


def test_requires_auth():
    c = make_client()
    assert c.get('/api/spaces').status_code == 401
    assert c.get('/api/me').status_code == 401


def test_validation_empty_name():
    c = auth_client('v1@example.com')
    r = c.post('/api/spaces', json={'name': '', 'description': ''})
    assert r.status_code == 422


def test_cascade_delete_space():
    c = auth_client('c1@example.com')
    space = c.post('/api/spaces', json={'name': 'S', 'description': ''}).json()
    subj = c.post(f"/api/spaces/{space['id']}/subjects", json={'name': 'Sub'}).json()
    ch = c.post(f"/api/subjects/{subj['id']}/chapters", json={'name': 'Ch'}).json()
    t = c.post(f"/api/chapters/{ch['id']}/topics", json={'name': 'T'}).json()
    assert c.delete(f"/api/spaces/{space['id']}").status_code == 200
    db = TestingSessionLocal()
    assert db.get(Space, space['id']) is None
    assert db.get(Subject, subj['id']) is None
    assert db.get(Chapter, ch['id']) is None
    assert db.get(Topic, t['id']) is None
    db.close()


def test_reorder_positions_dense():
    c = auth_client('p1@example.com')
    space = c.post('/api/spaces', json={'name': 'S', 'description': ''}).json()
    ids = []
    for n in ['A','B','C','D']:
        ids.append(c.post(f"/api/spaces/{space['id']}/subjects", json={'name': n}).json()['id'])
    new_order = [ids[3], ids[1], ids[0], ids[2]]
    r = c.post(f"/api/spaces/{space['id']}/subjects/reorder", json={'ordered_ids': new_order})
    assert r.status_code == 200
    rows = c.get(f"/api/spaces/{space['id']}/subjects").json()
    assert [r['id'] for r in rows] == new_order
    assert [r['position'] for r in rows] == [0,1,2,3]


def test_tenant_isolation_nested():
    a = auth_client('ta@example.com')
    b = auth_client('tb@example.com')
    space = a.post('/api/spaces', json={'name': 'A', 'description': ''}).json()
    subj = a.post(f"/api/spaces/{space['id']}/subjects", json={'name': 'Sub'}).json()
    ch = a.post(f"/api/subjects/{subj['id']}/chapters", json={'name': 'Ch'}).json()
    top = a.post(f"/api/chapters/{ch['id']}/topics", json={'name': 'Top'}).json()
    assert b.get(f"/api/spaces/{space['id']}/subjects").status_code == 404
    assert b.post(f"/api/subjects/{subj['id']}/chapters", json={'name':'x'}).status_code == 404
    assert b.get(f"/api/subjects/{subj['id']}/chapters").status_code == 404
    assert b.post(f"/api/chapters/{ch['id']}/topics", json={'name':'x'}).status_code == 404
    assert b.get(f"/api/chapters/{ch['id']}/topics").status_code == 404
    assert b.patch(f"/api/topics/{top['id']}", json={'name':'x'}).status_code == 404
    assert b.delete(f"/api/topics/{top['id']}").status_code == 404
    assert a.get(f"/api/chapters/{ch['id']}/topics").status_code == 200


def test_bulk_import_empty_rejected():
    c = auth_client('bulk@example.com')
    space = c.post('/api/spaces', json={'name': 'S', 'description': ''}).json()
    subj = c.post(f"/api/spaces/{space['id']}/subjects", json={'name': 'Sub'}).json()
    ch = c.post(f"/api/subjects/{subj['id']}/chapters", json={'name': 'Ch'}).json()
    r = c.post(f"/api/chapters/{ch['id']}/topics/bulk", json={'text': '  \n\n  '})
    assert r.status_code == 400
