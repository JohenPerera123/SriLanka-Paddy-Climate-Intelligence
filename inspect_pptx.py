import collections
import collections.abc
from pptx import Presentation

prs = Presentation("Final Presentation-Capstone Project in Data Science II.pptx")
for i, slide in enumerate(prs.slides):
    print(f"Slide {i}:")
    for shape in slide.shapes:
        if hasattr(shape, "text"):
            print(f"  - {shape.text[:100]}")
