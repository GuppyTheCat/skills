# Cases and parametrize

## Case tables

- A case is a frozen dataclass. A table is a module-level `*_CASES` list of `pytest.param(case, id="...")`.
- Cases follow the artifact placement rules: `cases.py` or `cases/` at the lowest folder that uses them ([placement.md](placement.md)).
- Build case data with the existing builder for that type instead of constructing it again.
- Import cases from the cases module, never from `conftest.py`.
- A small table with a few rows and no shared composition may stay inline in the test module.
- Do not write enum coercion tables; those tests should not exist (see Enums in the skill).

```python
@dataclass(frozen=True)
class SyncDirectionCase:
    direction: SyncDirection
    expected_count: int


SYNC_DIRECTION_CASES = [
    pytest.param(
        SyncDirectionCase(direction=SyncDirection.PUSH, expected_count=1),
        id="push_single",
    ),
]


@pytest.mark.parametrize("case", SYNC_DIRECTION_CASES)
def test_sync_count(case: SyncDirectionCase, sync_service: SyncService) -> None:
    assert sync_service.sync(case.direction) == case.expected_count
```

## Parametrize style

- Use `@pytest.mark.parametrize` instead of copying a test function.
- Do not fold unrelated guard branches into one large table when every row needs its own overrides, such as a matrix of a controller's early returns. For guard or early-return behavior, write focused tests or a focused parametrization whose rows share one reason, and assert the reason when the code returns it or records it in a test double.
- Stack `parametrize` decorators to get a Cartesian product.
- Give complex cases, and any case that needs marks, a readable id with `pytest.param(..., id="...")`.
