
def normalize_destination(name):
    """
    Standardize destination names before matching database records.
    """

    if not name:
        return ""

    name = name.strip().casefold()

    aliases = {
        "bangalore": "bengaluru",
        "bengaluru": "bengaluru",
        "amravati": "amaravati",
        "amaravati": "amaravati",
        "dalhousie": "dalhousie",
    }

    return aliases.get(name, name)
