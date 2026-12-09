# Fixtures and conftest.py

## Fixtures first

- Provide test data through fixtures. A fixture constructs the object inline, or calls a builder when a shared one exists ([placement.md](placement.md)).
- Construct a given entity in one place. Several fixtures or files that each build the same entity call for a builder.
- A folder's `conftest.py` may define entity fixtures that only that folder uses.

## conftest.py

- The root `tests/conftest.py` holds cross-cutting fixtures only. No `TEST_*` constants, no large static matrices, no cases.
- A `conftest.py` may define frozen dataclasses for fixture wiring or the test harness, and small pure helpers that exist only to support its fixtures.
- Dataclasses that describe parametrize cases go in cases, not in `conftest.py` ([cases.md](cases.md)).
- Wiring for a layer goes in `tests/<layer>/conftest.py`. Wiring and entity fixtures for one subfolder go in that subfolder's `conftest.py`.

## Names and scopes

- Name a fixture after what it provides: `account_repository`, `sync_service`, `user`. No `simple_*` or `mock_*` prefixes; the `Mock` prefix belongs to test-double classes ([mocking.md](mocking.md)).
- In infrastructure tests, name the fixture after the concrete adapter under test, for example `postgres_user_repository` or `payments_api`.
- Pick the scope by cost and state: `session` or `package` for expensive objects that never change, `module` for service graphs, the default function scope for per-test state.

## Composable entity fixtures

Use this for a frozen entity or DTO with a few fields that tests override:

- Define one fixture per overridable field (`user_id`, `user_email`) and one entity fixture that takes them, in the nearest `conftest.py` that every user of the entity shares. That is usually the root one when several layers use it.
- A test overrides a field by parametrizing the field fixture's name.
- When case types name the same field differently (`profile_type` in one, `target_profile` in another), the field fixture may take the `case` parameter and read the field from it.

```python
@pytest.fixture
def user_id() -> int | None:
    return TEST_USER_ID


@pytest.fixture
def user_email() -> str | None:
    return None


@pytest.fixture
def user(user_id: int | None, user_email: str | None) -> User:
    return User(id=user_id, email=user_email)


@pytest.mark.parametrize("user_email", ["a@example.com"])
def test_greeting(user: User) -> None:
    assert greeting(user) == "Hello, a@example.com"
```

When a shared builder exists, the entity fixture delegates to it:

```python
@pytest.fixture
def user(user_id: int | None, user_email: str | None) -> User:
    return build_user(id=user_id, email=user_email)
```

The pattern does not apply to wiring fixtures (service graphs, mocks), to fixtures that return parameter or environment dicts, or to payload builders.
