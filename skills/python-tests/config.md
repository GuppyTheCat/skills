# pytest and coverage configuration

Starting values for a project with no test config yet. A project that already has one keeps it.

## pytest

```toml
[tool.pytest.ini_options]
addopts = "--random-order --durations=10"
testpaths = ["tests"]
```

For async code, add to the same table:

```toml
asyncio_mode = "auto"
asyncio_default_fixture_loop_scope = "function"
```

## Dev dependencies

Add them with `uv add --dev`:

- Always: `pytest`, `pytest-random-order`, `coverage`.
- Code that calls HTTP through `requests`: `responses`, and `pytest-env` when tests need fixed environment variables from config.
- Async code: `pytest-asyncio`, and `aioresponses` when it calls HTTP through `aiohttp`.

## Composition root smoke test

When the project has one function that builds its dependency injection container or object graph, add one test that calls it and checks the type of the result:

```python
from my_app.composition import Container, build_container


def test_build_container() -> None:
    assert isinstance(build_container(), Container)
```

Do not test each registration. The fixture graphs in `conftest.py` exercise the wiring.

## Coverage

```bash
uv run coverage run -m pytest -vv
uv run coverage report -m
```

`-m` lists the missing line numbers.

```toml
[tool.coverage.run]
source = ["<package_name>"]
omit = ["__init__.py", "tests/*", "constants.py", "*/config.py"]

[tool.coverage.report]
show_missing = true
exclude_lines = [
    "pragma: no cover",
    "@abstractmethod",
    'if __name__ == "__main__":',
    "if TYPE_CHECKING:",
]
```

- `source` is the importable package under test, not the entry-point scripts that start it.
- A pattern with no directory separator, such as `constants.py`, matches that file name in every directory, so constants at every test level are omitted.
- Do not write tests for `raise NotImplementedError` under `@abstractmethod`; `exclude_lines` covers it.
- When `coverage report -m` lists missing lines, close them with targeted tests, not `# pragma: no cover`.

## Ruff

Asserts are the point of a test, so ignore `S101` at least for tests:

```toml
[tool.ruff.lint.per-file-ignores]
"tests/**" = ["S101"]
```

The usual `noqa` codes in tests are `PLR0913` for a test that takes many parametrize arguments, and `ANN002`, `ANN003`, `ANN202` for inline stub functions.
