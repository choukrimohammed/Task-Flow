def test_dashboard_stats(client):
    # empty
    r = client.get("/dashboard/")
    assert r.status_code == 200
    data = r.json()
    assert data["total_projects"] == 0
    assert data["total_tasks"] == 0

    p = client.post("/projects/", json={"name": "P", "description": None}).json()
    client.post(
        "/tasks/",
        json={"title": "A", "status": "todo", "priority": "high", "project_id": p["id"], "due_date": "2000-01-01"},
    )
    client.post(
        "/tasks/",
        json={"title": "B", "status": "in_progress", "priority": "medium", "project_id": p["id"]},
    )
    client.post(
        "/tasks/",
        json={"title": "C", "status": "done", "priority": "low", "project_id": p["id"]},
    )

    r = client.get("/dashboard/")
    assert r.status_code == 200
    data = r.json()
    assert data["total_projects"] == 1
    assert data["total_tasks"] == 3
    assert data["todo_tasks"] == 1
    assert data["in_progress_tasks"] == 1
    assert data["done_tasks"] == 1
    assert data["overdue_tasks"] == 1
