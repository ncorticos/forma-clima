#!/bin/sh
set -eu
exe="${1:?Indique o caminho do EnergyPlus}"
mkdir -p results rad
python3 thermal.py "$exe" results
python3 -c 'from thermal import *;batch([(k,t,1,a,0) for t in profiles for a in [45,135] for k in sel])' "$exe" results
python3 light.py rad
python3 light.py rad diag
python3 select25.py "$exe" results
python3 select25.py "$exe" results diag
python3 check.py rad
python3 weathercheck.py rad
python3 summarise.py "$exe" results
