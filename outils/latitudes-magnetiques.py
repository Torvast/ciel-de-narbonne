"""Latitude magnétique de chaque lieu de la page, pour le tableau MAG de aurores.js.
On suit la ligne de champ du modèle IGRF depuis 110 km de haut, là où brillent les aurores, jusqu'à son sommet.
Plus elle monte loin, plus le lieu est proche du pôle magnétique.
Usage : pip install ppigrf, puis python3 outils/latitudes-magnetiques.py [année]   À refaire tous les cinq ans environ.
Sources : IGRF (IAGA), calcul par ppigrf (licence MIT). SPDX-License-Identifier: MIT"""
import datetime, pathlib, re, sys
import numpy as np, ppigrf

ICI = pathlib.Path(__file__).resolve().parent.parent
DATE = datetime.datetime(int(sys.argv[1]) if len(sys.argv) > 1 else 2027, 1, 1)
RT, HAUT = 6371.2, 110  # rayon de la Terre et altitude de l'aurore, en km


def champ(P):
    """Direction du champ (vecteur unité) et sa part verticale, aux points P en km, repère terrestre."""
    r = np.linalg.norm(P, axis=1)
    t, p = np.arccos(P[:, 2] / r), np.arctan2(P[:, 1], P[:, 0])
    br, bt, bp = [np.asarray(x).ravel() for x in ppigrf.igrf_gc(r, np.degrees(t), np.degrees(p), DATE)]
    st, ct, sp, cp = np.sin(t), np.cos(t), np.sin(p), np.cos(p)
    v = br[:, None] * np.c_[st * cp, st * sp, ct] + bt[:, None] * np.c_[ct * cp, ct * sp, -st] + bp[:, None] * np.c_[-sp, cp, 0 * p]
    return v / np.linalg.norm(v, axis=1)[:, None], br


def latitudes(la, lo):
    f, g = np.radians(la), np.radians(lo)
    n = 6378.137 / np.sqrt(1 - .00669438 * np.sin(f) ** 2)
    P = np.c_[(n + HAUT) * np.cos(f) * np.cos(g), (n + HAUT) * np.cos(f) * np.sin(g), (n * (1 - .00669438) + HAUT) * np.sin(f)]
    sens = np.sign(champ(P)[1])  # vers le haut : le champ entre dans la Terre au nord, en sort au sud
    fini, sommet = np.zeros(len(la), bool), np.linalg.norm(P, axis=1)
    while not fini.all():
        r = np.linalg.norm(P, axis=1)
        pas = (np.minimum(200, .02 * r) * sens)[:, None]
        Q = P + pas * champ(P + pas * champ(P)[0] / 2)[0]
        rq = np.linalg.norm(Q, axis=1)
        fini |= (rq < r) | (r > 30 * RT)
        P = np.where(fini[:, None], P, Q)
        sommet = np.maximum(sommet, np.linalg.norm(P, axis=1))
    return -sens * np.degrees(np.arccos(np.sqrt((RT + HAUT) / sommet)))


if __name__ == '__main__':
    n = r'(-?\d*\.?\d+)'
    lieux = re.findall(r"\['([a-z0-9-]+)',.*?, " + n + ', ' + n + r", '[A-Z][A-Za-z_/-]+'", (ICI / 'lieux.js').read_text('utf-8'))
    A = latitudes(np.array([float(l[1]) for l in lieux]), np.array([float(l[2]) for l in lieux]))
    print(',\n'.join(f"'{l[0]}': {round(float(a), 1):g}" for l, a in zip(lieux, A)))
