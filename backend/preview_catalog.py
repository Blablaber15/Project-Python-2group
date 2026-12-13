"""Read the owner-approved table layout for the isolated test build."""
from pathlib import Path


def catalog():
    source = Path(__file__).resolve().parents[1] / "README.md"
    features, offers, plans = [], [], []
    for line in source.read_text(encoding="utf8").splitlines():
        if not line.startswith("| ") or line.startswith(("| Возможность ", "| Free ", "| Услуга ")):
            continue
        cells = [value.strip() for value in line.strip("|").split("|")]
        if len(cells) == 4:
            features.append(cells)
        elif len(cells) == 3:
            plans = cells
        elif len(cells) == 2:
            offers.append(cells)
    if len(plans) != 3 or not features or not offers:
        raise ValueError("Проверьте формат таблиц README")
    tracking = next(row for row in features if row[0] == "Отслеживаемые предметы")
    tracking[1] = "3"  # Только сценарий Free в демо
    return dict(features=features, plans=plans, offers=offers,
                watchLimits=list(map(int, tracking[1:])))
