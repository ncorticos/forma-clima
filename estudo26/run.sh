#!/bin/sh
set -eu
exe="${1:?Indique o caminho do EnergyPlus}"
mkdir -p results results3 rad rad3
python3 daylight.py rad 2>light.log
python3 validation.py rad 2>validate.log
python3 contrast.py rad 2>ineti.log
python3 campaign.py "$exe" results
python3 lisbon.py "$exe" results
python3 refine.py "$exe" results
python3 midlight.py rad 2>mid.log
python3 finalise.py "$exe" results
python3 local26.py "$exe" results3
python3 flags.py
python3 audit.py
