def test_project_crud(client):
    # create
    r = client.post("/projects/", json={"name": "Alpha", "description": "First"})
    assert r.status_code == 201
    project = r.json()
    assert project["name"] == "Alpha"
    project_id = project["id"]

    # list
    r = client.get("/projects/")
    assert r.status_code == 200
    assert any(p["id"] == project_id for p in r.json())

    # get
    r = client.get(f"/projects/{project_id}")
    assert r.status_code == 200
    assert r.json()["name"] == "Alpha"

    # update
    r = client.put(f"/projects/{project_id}", json={"name": "Alpha 2"})
    assert r.status_code == 200
    assert r.json()["name"] == "Alpha 2"

    # delete
    r = client.delete(f"/projects/{project_id}")
    assert r.status_code == 204

    r = client.get(f"/projects/{project_id}")
    assert r.status_code == 404
