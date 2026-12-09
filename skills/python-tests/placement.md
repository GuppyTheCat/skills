# Placement of test artifacts

Four kinds of shared artifact live outside test modules:

| Artifact | Holds |
|---|---|
| `constants.py` | `TEST_*` values |
| builders | Pure factory functions for test data |
| mocks | `Mock*` test-double classes |
| cases | Frozen dataclass case types and `*_CASES` tables |

Fixtures live in `conftest.py`; see [fixtures.md](fixtures.md).

## What goes where

| Need | Location |
|---|---|
| Shared IDs and fixed values | Nearest `constants.py` |
| Cross-cutting patches: I/O, the logger, subprocess recorders | Root `tests/conftest.py` |
| A service graph wired once per test | `conftest.py` in the same folder as the tests |
| An entity many tests use | A composable fixture in the nearest shared `conftest.py`, or a builder when construction is reused |
| Pure object construction | Nearest builders |
| Parametrize tables | Nearest cases |
| A hand-rolled test double | Nearest mocks |

## Layered and flat suites

| Suite | Where artifacts go |
|---|---|
| Layered: `tests/` has folders that mirror production packages | In the layer folder or one of its subfolders. Only `constants.py` may also sit at the `tests/` root, for values shared across layers |
| Flat: every `test_*.py` sits at the `tests/` root | At the `tests/` root |

Layered:

```
tests/
├── constants.py              # optional: values shared across layers
├── conftest.py               # cross-cutting fixtures only
└── <layer>/
    ├── constants.py          # optional: layer-scoped values
    ├── builders.py | builders/
    ├── mocks.py | mocks/
    ├── cases.py | cases/
    ├── conftest.py           # optional: wiring and folder-local fixtures
    ├── test_<module>.py
    └── <subfolder>/
        ├── constants.py
        ├── builders.py | builders/
        ├── mocks.py | mocks/
        ├── cases.py | cases/
        ├── conftest.py
        └── test_<module>.py
```

Flat:

```
tests/
├── constants.py
├── conftest.py
├── builders.py | builders/
├── mocks.py | mocks/
├── cases.py | cases/
└── test_<module>.py
```

## Lowest level of use

In a layered suite:

- Put an artifact in a subfolder when only that subfolder's tests use it.
- Put it in the layer folder when tests across the layer use it.
- When a sibling or parent folder starts importing it, move it up one level. Never keep copies at two levels.

## File or package

Builders, mocks and cases can each be a single module (`builders.py`, `mocks.py`, `cases.py`) or a package (`builders/`, `mocks/`, `cases/`). Use the module for one or two small definitions and the package once there are several entities or scenario groups. A `mocks/` package holds one `mock_<port>.py` per `Mock*` class.

Constants are always a single `constants.py`, never a package. Test doubles never go in a root `doubles/` folder or in loose `mock_*.py` files beside the tests.

## Examples

| Usage | Location |
|---|---|
| Small project, all tests at the `tests/` root | `tests/builders.py`, `tests/mocks.py`, `tests/cases.py` |
| Request builders shared by several application test folders | `tests/application/builders/requests.py` |
| Cases used only by service tests | `tests/application/services/cases.py` |
| HTTP payload builders used only by repository tests | `tests/infrastructure/repositories/builders/payloads.py` |
| A mock used only by one use case's tests | `tests/application/<use_case>/mocks/mock_<port>.py` |

## Imports across folders

Import an artifact with an absolute import from the nearest ancestor folder that defines it, for example `from tests.constants import TEST_USER_ID` or `from tests.infrastructure.repositories.constants import TEST_PAGE_SIZE`.

## Constants

- Name every value `TEST_*`: IDs, emails, fixed strings.
- A `constants.py` holds `TEST_*` scalars and simple immutable tuples used as parametrize inputs. Fixtures go in `conftest.py`, case dataclasses in cases ([cases.md](cases.md)), and callables in builders.
- Several `constants.py` files may coexist. A scoped one holds only values local to its folder and imports shared values from its nearest ancestor, usually `tests.constants`.

## Builders

- A builder is a pure function that returns test data. It is not a fixture and does not define case dataclasses.
- Name it after the state it produces: `active_user`, `account_with_groups`.
- Dict payloads, such as request parameters or environment mappings, are built by builders too; a fixture may delegate to them.
- Builders import `TEST_*` values from the nearest `constants.py`. There is no `common.py` inside builders.
- Builders for a type live with the layer that owns the type, and other layers import them from there. Subfolder builders hold compositions for one scenario.

### When to add a builder

Add a builder when the same entity or payload is constructed in two or more test modules or layers, or when tests need scenario variants that field fixtures plus one entity fixture cannot express cleanly. When one composable entity fixture covers the suite ([fixtures.md](fixtures.md)), skip the builder.
