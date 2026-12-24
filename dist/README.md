# Frozen devices

This directory is reserved for standalone Max for Live devices. Only add
`<device name>.amxd` files after freezing in Max and testing each copy in
isolation. The [device registry](../scripts/devices.mjs) defines the names.

Follow the [distribution guide](../docs/distribution.md) for dependencies
and Live checks. From the repository root, run `make check-dist` to check
the full set. A development build leaves this directory untouched.
