# Test doubles, I/O and exceptions

## pytest and plain Python only

Test doubles come from fixtures, `monkeypatch`, hand-rolled classes, and the HTTP libraries below. `unittest.mock` is not used: no `MagicMock`, `Mock()`, `@patch` or `patch.object`.

## Naming

- Name every hand-rolled double `Mock<Name>`: `MockAccountRepository`, `MockPaymentsApi`. Use the `Mock` prefix for domain and application collaborators and for infrastructure clients alike, even when the class does not subclass an abstraction. Do not name a stand-in for a port `Stub*` or `Fake*`.
- A `Mock*` class records calls and returns configured responses.
- Mocks live in `mocks.py` or `mocks/mock_<port>.py` at the lowest folder that uses them ([placement.md](placement.md)).

## Hand-rolled collaborators

Subclass the abstraction and record each call in a public list set in `__init__`, so calls never leak between instances:

```python
class MockInteractionRepository(AbstractInteractionRepository):
    def __init__(self, interactions: list[Interaction]) -> None:
        self.interactions = interactions
        self.get_by_ticket_id_calls: list[int] = []

    def get_by_ticket_id(self, ticket_id: int) -> list[Interaction]:
        self.get_by_ticket_id_calls.append(ticket_id)
        return self.interactions
```

Assert on the lists at the test site:

```python
service.sync(account)
assert mock_repo.save_calls == [(account.id, expected_groups)]
```

- Write the assertion inline in the test. Do not add `assert_*` helper methods to mock classes.
- Assert the exact recorded calls when the call itself is the behavior under test: which id was looked up, which account was saved, that nothing was read after an early return.
- Assert at the observable boundary, on recorded arguments and keys, not on private state of the unit under test.

## Stubbing one function

Replace a single collaborator method with an inline function through `monkeypatch.setattr`:

```python
async def stub(*_, **__):  # noqa: ANN002, ANN003, ANN202
    return expected

monkeypatch.setattr(service.port, "fetch_items", stub)
```

## HTTP

- `requests`: use the `responses` library through a `responses.RequestsMock` fixture and register replies with `mock.add(...)`. The repository or client under test stays real.
- `aiohttp`: use `aioresponses` and keep `passthrough_unmatched` at its default `False`, so a request with no registered reply fails instead of reaching the network. Verify a request with `assert_called_once_with(url, method, ...)`.

## Environment variables

Set the environment variables an entry point, handler or worker reads with `monkeypatch.setenv`. pytest restores them after the test. Call the settings loader with `env_file=None`, which skips the project `.env`.

## Databases

Choose by what the test checks:

- SQL or ORM logic inside the repository: a real in-memory SQLite database with seed and cleanup helpers.
- Business logic above the repository: a hand-rolled `Mock*` repository subclass.
- A thin SQL adapter: a fake connection that records the SQL, arguments and result key it receives. Assert stable intent (which lookup path, which arguments, which key), not the multiline SQL text.

## Logging

- Treat the real logger as an ordinary collaborator. A root `conftest.py` fixture provides the production logger with its output redirected, and tests inject it into the code under test.
- Assert on log output only in the logger's own tests, capturing lines with `tmp_path` or patched I/O: payload shape, level, extra fields.
- Everywhere else, do not create `MockLogger` or other log-capturing doubles, and do not assert messages, call counts or extra fields. Assert the unit's observable results: return values, artifacts, recorded port calls.

## Exceptions

```python
with pytest.raises(DomainError) as exc_info:
    service.do_invalid()
assert str(exc_info.value) == expected_message
```
