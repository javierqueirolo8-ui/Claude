"""Valida arbol_tecnologico.csv: ids unicos, requisitos existentes, orden de eras y ciclos."""
import csv
import sys
from collections import Counter
from graphlib import CycleError, TopologicalSorter
from pathlib import Path

filas = list(csv.DictReader(Path(__file__).with_name("arbol_tecnologico.csv").open(encoding="utf-8")))
era = {f["id"]: int(f["era"]) for f in filas}
req = {f["id"]: [r for r in f["requiere"].split(";") if r] for f in filas}
errores = [f"columnas de mas o de menos: {f}" for f in filas if None in f or None in f.values()]
errores += [f"id repetido: {i}" for i, n in Counter(f["id"] for f in filas).items() if n > 1]
errores += [f"nombre repetido: {i}" for i, n in Counter(f["nombre"].lower() for f in filas).items() if n > 1]
for i, rs in req.items():
    for r in rs:
        if r not in era:
            errores.append(f"{i} pide {r}, que no existe")
        elif era[r] > era[i]:
            errores.append(f"{i} (era {era[i]}) pide {r} (era {era[r]})")
try:
    orden = list(TopologicalSorter(req).static_order())
except CycleError as e:
    errores.append(f"ciclo: {e.args[1]}")
print("\n".join(errores) or "Sin errores")
recursos = sum(f["area"] == "recursos" for f in filas)
print(f"{len(filas)} filas: {recursos} recursos y {len(filas) - recursos} tecnologias")
print(Counter(f["area"] for f in filas).most_common())
sys.exit(bool(errores))
