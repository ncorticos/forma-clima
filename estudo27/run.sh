#!/bin/sh
set -eu
exe="${1:?Indique o caminho do EnergyPlus}"
mkdir -p complete results3 rad3 fine
for name in campaign choose envelope experiment light lisbon roof uses; do cp "../estudo26/$name.py" .; done
cp ../estudo26/sites.json ../estudo26/data.json .
cp ../matriz26.csv ../lisboa26.csv ../selecao26.csv .
python3 replay.py "$exe" complete
python3 local26.py "$exe" results3
python3 sensitivity.py "$exe" fine
python3 suncheck.py "$exe" solar
python3 moisture.py "$exe" moisture
python3 finalise.py "$exe" complete
python3 flags.py
python3 audit.py
python3 compare.py
python3 annotate.py
python3 deep.py "$exe" results automatic
python3 depth.py
