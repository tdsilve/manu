from fastapi.testclient import TestClient

from manu.app import create_app


def test_saude_responde_ok() -> None:
    cliente = TestClient(create_app())

    resposta = cliente.get("/saude")

    assert resposta.status_code == 200
    assert resposta.json() == {"status": "ok"}
