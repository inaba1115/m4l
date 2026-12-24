NPM ?= npm

.PHONY: all build test check check-dist help

all: check

build:
	$(NPM) run build

test:
	$(NPM) test

# Finish building before starting tests, including when invoked with make -j.
check: build
	$(MAKE) test

# Check the complete release separately so local builds never need Max.
check-dist:
	$(NPM) run check:dist

help:
	@printf '%s\n' \
	  'make / make check  Build and test the development devices' \
	  'make build         Generate unfrozen development devices' \
	  'make test          Validate existing devices without rebuilding' \
	  'make check-dist    Validate the complete frozen device set in dist/' \
	  'make help          Show these commands'
