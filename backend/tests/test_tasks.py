def create_project(client, name="Proj"):
    r = client.post("/projects/", json={"name": name, "description": None})
    assert r.status_code == 201
    return r.json()


def test_task_crud_and_filters(client):
    p1 = create_project(client, "P1")
    p2 = create_project(client, "P2")

    # create
    r = client.post(
        "/tasks/",
        json={
            "title": "Write docs",
            "description": "README",
            "status": "todo",
            "priority": "high",
            "due_date": "2026-01-10",
            "project_id": p1["id"],
        },
    )
    assert r.status_code == 201
    t1 = r.json()
    assert t1["title"] == "Write docs"

    r = client.post(
        "/tasks/",
        json={
            "title": "Ship feature",
            "description": "backend work",
            "status": "in_progress",
            "priority": "medium",
            "due_date": "2026-02-01",
            "project_id": p2["id"],
        },
    )
    assert r.status_code == 201
    t2 = r.json()

    # list all
    r = client.get("/tasks/")
    assert r.status_code == 200
    assert len(r.json()) == 2

    # filter by project
    r = client.get(f"/tasks/?project_id={p1['id']}")
    assert len(r.json()) == 1
    assert r.json()[0]["id"] == t1["id"]

    # filter by status
    r = client.get("/tasks/?status=in_progress")
    assert len(r.json()) == 1
    assert r.json()[0]["id"] == t2["id"]

    # filter by priority
    r = client.get("/tasks/?priority=high")
    assert len(r.json()) == 1
    assert r.json()[0]["id"] == t1["id"]

    # search q
    r = client.get("/tasks/?q=docs")
    assert len(r.json()) == 1
    assert r.json()[0]["id"] == t1["id"]

    # update
    r = client.put(f"/tasks/{t1['id']}", json={"status": "done", "priority": "low"})
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "done"
    assert body["priority"] == "low"

    # get
    r = client.get(f"/tasks/{t1['id']}")
    assert r.status_code == 200

    # delete
    r = client.delete(f"/tasks/{t2['id']}")
    assert r.status_code == 204
    r = client.get(f"/tasks/{t2['id']}")
    assert r.status_code == 404


def test_task_requires_existing_project(client):
    r = client.post(
        "/tasks/",
        json={"title": "Orphan", "status": "todo", "priority": "low", "project_id": 9999},
    )
    assert r.status_code == 400
