---
name: python-tests
description: >-
  Python tests: use when writing or editing pytest tests, conftest.py,
  fixtures, test mocks or parametrize cases, or configuring pytest and
  coverage.
---

# Python tests

Conventions for pytest suites. Run tests through uv as described in `python-code`.

## Precedence

The repository's own conventions win. Check its agent instructions (`AGENTS.md`, `CLAUDE.md`, rule folders), its pytest config, and the tests next to the one you are writing. Apply this skill only where they say nothing.

## Test functions

- Write test functions, not `class Test*`.
- Keep one test module per source module: `test_<module>.py`.
- Name a test `test_<behavior>`. When it checks a boolean result, end with the expected value: `test_is_expired_false`. When it checks a raised exception, end with the exception: `test_parse_date_value_error`.
- Annotate every test with `-> None` and type every parameter, fixtures included.
- Keep arrange, act and assert implicit. Fixtures and `parametrize` arrange, the body makes one call to the unit under test, and the asserts check its return value or what the test doubles recorded. No `# Arrange` comments.

## Layout

A suite is either layered or flat:

- **Layered.** `tests/` mirrors the production packages, whatever they are called (`domain/`, `application/`, `infrastructure/`, or feature packages). Each test module sits in the folder that mirrors its source module.
- **Flat.** Every `test_*.py` sits at the `tests/` root.

Shared test artifacts (`constants.py`, builders, mocks, cases) sit at the lowest folder whose tests use them. When a sibling or parent folder starts importing one, move it up one level instead of copying it. In a layered suite, builders, mocks and cases never sit at the `tests/` root; only `tests/constants.py` may. Read [placement.md](placement.md) before adding any of these files.

## Test doubles

Every test double is a pytest fixture, a `monkeypatch` stub, or a hand-rolled class:

- A collaborator behind an abstraction gets a `Mock<Name>` class that subclasses the abstraction, records each call in a public list, and returns configured values. The test asserts on that list directly.
- A single function to replace gets an inline stub installed with `monkeypatch.setattr`.
- HTTP calls go through `responses` (for `requests`) or `aioresponses` (for `aiohttp`), with the real client under test.

`unittest.mock` is not used: no `MagicMock`, `Mock()`, `@patch` or `patch.object`. Read [mocking.md](mocking.md) before writing a test double.

## Enums

Test an enum only when it carries logic: a classmethod or factory, a mapping to another enum, or a check on its members. Do not test what the standard library already guarantees, such as `Color(1) is Color.RED` or `Status("open")` coercion, and add no test module for an enum that only declares members.

## Async tests

Set `asyncio_mode = "auto"` in the pytest config (see [config.md](config.md)). `async def` tests and fixtures then run without a `@pytest.mark.asyncio` marker on each one.

## References

- [placement.md](placement.md): read when adding or moving a `constants.py`, builder, mock or cases file, or importing one from another folder.
- [fixtures.md](fixtures.md): read when writing a `conftest.py` or a fixture.
- [cases.md](cases.md): read when parametrizing a test.
- [mocking.md](mocking.md): read when a test needs a test double, HTTP, environment variables, a database or a logger, or asserts an exception.
- [config.md](config.md): read when setting up pytest or coverage in `pyproject.toml`, adding test dev dependencies, or closing coverage gaps.
