default:
    @just --list

# Z-Platform manages launchd and the per-project staging directory.
zp_root := env("ZP_ROOT", "../Z-Platform")

dev:
    deno task preview

test:
    python3 -B "{{zp_root}}/recipe.py" test deno.json src tests/engine_test.ts tests/model_test.ts

lint:
    deno check src/main.ts scripts/build.ts scripts/serve.ts

build:
    deno task build
    python3 -B "{{zp_root}}/recipe.py" stage

install:
    test -s dist/index.html && test -s dist/app.js
    python3 -B "{{zp_root}}/recipe.py" install

clean:
    python3 -B "{{zp_root}}/recipe.py" clean

# The test recipe runs this target in a disposable checkout.
_zp-test:
    test -n "$ZP_TEST_HOME" && test "$HOME" = "$ZP_TEST_HOME"
    deno test tests/engine_test.ts tests/model_test.ts
