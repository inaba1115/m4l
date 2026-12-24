{
  "patcher": {
    "fileversion": 1,
    "appversion": {
      "major": 9,
      "minor": 0,
      "revision": 0,
      "architecture": "x64",
      "modernui": 1
    },
    "classnamespace": "box",
    "rect": [
      80,
      80,
      1180,
      920
    ],
    "bglocked": 0,
    "openinpresentation": 1,
    "default_fontsize": 12,
    "default_fontface": 0,
    "default_fontname": "Arial",
    "gridonopen": 1,
    "gridsize": [
      15,
      15
    ],
    "gridsnaponopen": 1,
    "objectsnaponopen": 1,
    "statusbarvisible": 2,
    "toolbarvisible": 1,
    "lefttoolbarpinned": 0,
    "toptoolbarpinned": 0,
    "righttoolbarpinned": 0,
    "bottomtoolbarpinned": 0,
    "toolbars_unpinned_last_save": 0,
    "tallnewobj": 0,
    "boxanimatetime": 200,
    "enablehscroll": 1,
    "enablevscroll": 1,
    "devicewidth": 680,
    "description": "Scatter 128 notes into a seeded golden rectangle and play spatial chords",
    "digest": "Random, note-centered and tiled spatial MIDI chords",
    "tags": "MIDI spatial chord seed random scale generator",
    "bgcolor": [
      0.055,
      0.066,
      0.075,
      1
    ],
    "boxes": [
      {
        "box": {
          "id": "field",
          "maxclass": "jsui",
          "patching_rect": [
            12,
            8,
            225,
            156
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "presentation": 1,
          "presentation_rect": [
            12,
            8,
            225,
            156
          ],
          "filename": "scatter.brain.ui.js",
          "varname": "ScatterBrain_Field",
          "outlettype": [
            ""
          ],
          "parameter_enable": 0,
          "border": 0,
          "ignoreclick": 0,
          "background": 0,
          "annotation": "Hover over a point to see its note and MIDI number below the plot. Cyan points pass both filters. Bright points are held on this map. Gray rings mark held notes from earlier seeds. Tile uses 16 columns and 8 rows."
        }
      },
      {
        "box": {
          "id": "title",
          "maxclass": "comment",
          "patching_rect": [
            256,
            12,
            144,
            24
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            256,
            12,
            144,
            24
          ],
          "text": "SCATTER BRAIN",
          "fontsize": 16,
          "fontname": "Arial",
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "subtitle",
          "maxclass": "comment",
          "patching_rect": [
            408,
            16,
            168,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            408,
            16,
            168,
            16
          ],
          "text": "SPATIAL CHORD GENERATOR",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "seed-label",
          "maxclass": "comment",
          "patching_rect": [
            256,
            44,
            136,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            256,
            44,
            136,
            16
          ],
          "text": "SEED",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "seed",
          "maxclass": "live.numbox",
          "patching_rect": [
            256,
            64,
            136,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            256,
            64,
            136,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "ScatterBrain_seed",
          "active": 1,
          "appearance": 0,
          "fontsize": 11,
          "fontname": "Arial",
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Choose 0-999999. The same seed restores the same 128 points. Random-mode center choices use an independent random stream.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Seed",
              "parameter_shortname": "Seed",
              "parameter_mmin": 0,
              "parameter_mmax": 999999,
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 0,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_steps": 1000000
            }
          }
        }
      },
      {
        "box": {
          "id": "seed-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            250,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend seed"
        }
      },
      {
        "box": {
          "id": "mode-label",
          "maxclass": "comment",
          "patching_rect": [
            400,
            44,
            112,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            400,
            44,
            112,
            16
          ],
          "text": "MODE",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "mode",
          "maxclass": "live.numbox",
          "patching_rect": [
            400,
            64,
            112,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            400,
            64,
            112,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "ScatterBrain_mode",
          "active": 1,
          "appearance": 0,
          "fontsize": 11,
          "fontname": "Arial",
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Drag up/down: Random chooses any center; Note centers on the input pitch's point even if filtered; Tile maps MIDI 0-127 to a 16 by 8 grid.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Mode",
              "parameter_shortname": "Mode",
              "parameter_mmin": 0,
              "parameter_mmax": 2,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "Random",
                "Note",
                "Tile"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "mode-message",
          "maxclass": "newobj",
          "patching_rect": [
            245,
            250,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend mode"
        }
      },
      {
        "box": {
          "id": "radius-label",
          "maxclass": "comment",
          "patching_rect": [
            520,
            44,
            148,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            520,
            44,
            148,
            16
          ],
          "text": "RADIUS / SHORT SIDE (%)",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "radius",
          "maxclass": "live.numbox",
          "patching_rect": [
            520,
            64,
            148,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            520,
            64,
            148,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "ScatterBrain_radius",
          "active": 1,
          "appearance": 0,
          "fontsize": 11,
          "fontname": "Arial",
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Circle radius as a percentage of the rectangle's short side (0-200%). Changes apply to the next Note On. Points on the boundary are included.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Radius",
              "parameter_shortname": "Radius",
              "parameter_mmin": 0,
              "parameter_mmax": 200,
              "parameter_initial": [
                20
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 0,
              "parameter_unitstyle": 1,
              "parameter_defer": 1
            }
          }
        }
      },
      {
        "box": {
          "id": "radius-message",
          "maxclass": "newobj",
          "patching_rect": [
            470,
            250,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend radius"
        }
      },
      {
        "box": {
          "id": "low-label",
          "maxclass": "comment",
          "patching_rect": [
            256,
            96,
            64,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            256,
            96,
            64,
            16
          ],
          "text": "LOW",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "low",
          "maxclass": "live.numbox",
          "patching_rect": [
            256,
            116,
            64,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            256,
            116,
            64,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "ScatterBrain_low",
          "active": 1,
          "appearance": 0,
          "fontsize": 11,
          "fontname": "Arial",
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Lowest permitted output note, inclusive. C3 = MIDI 60. Reversed LOW/HIGH are interpreted as the same inclusive range. Filtering never moves the points.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Low Note",
              "parameter_shortname": "Low",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "C-2",
                "C#-2",
                "D-2",
                "D#-2",
                "E-2",
                "F-2",
                "F#-2",
                "G-2",
                "G#-2",
                "A-2",
                "A#-2",
                "B-2",
                "C-1",
                "C#-1",
                "D-1",
                "D#-1",
                "E-1",
                "F-1",
                "F#-1",
                "G-1",
                "G#-1",
                "A-1",
                "A#-1",
                "B-1",
                "C0",
                "C#0",
                "D0",
                "D#0",
                "E0",
                "F0",
                "F#0",
                "G0",
                "G#0",
                "A0",
                "A#0",
                "B0",
                "C1",
                "C#1",
                "D1",
                "D#1",
                "E1",
                "F1",
                "F#1",
                "G1",
                "G#1",
                "A1",
                "A#1",
                "B1",
                "C2",
                "C#2",
                "D2",
                "D#2",
                "E2",
                "F2",
                "F#2",
                "G2",
                "G#2",
                "A2",
                "A#2",
                "B2",
                "C3",
                "C#3",
                "D3",
                "D#3",
                "E3",
                "F3",
                "F#3",
                "G3",
                "G#3",
                "A3",
                "A#3",
                "B3",
                "C4",
                "C#4",
                "D4",
                "D#4",
                "E4",
                "F4",
                "F#4",
                "G4",
                "G#4",
                "A4",
                "A#4",
                "B4",
                "C5",
                "C#5",
                "D5",
                "D#5",
                "E5",
                "F5",
                "F#5",
                "G5",
                "G#5",
                "A5",
                "A#5",
                "B5",
                "C6",
                "C#6",
                "D6",
                "D#6",
                "E6",
                "F6",
                "F#6",
                "G6",
                "G#6",
                "A6",
                "A#6",
                "B6",
                "C7",
                "C#7",
                "D7",
                "D#7",
                "E7",
                "F7",
                "F#7",
                "G7",
                "G#7",
                "A7",
                "A#7",
                "B7",
                "C8",
                "C#8",
                "D8",
                "D#8",
                "E8",
                "F8",
                "F#8",
                "G8"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "low-message",
          "maxclass": "newobj",
          "patching_rect": [
            695,
            250,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend low"
        }
      },
      {
        "box": {
          "id": "high-label",
          "maxclass": "comment",
          "patching_rect": [
            328,
            96,
            64,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            328,
            96,
            64,
            16
          ],
          "text": "HIGH",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "high",
          "maxclass": "live.numbox",
          "patching_rect": [
            328,
            116,
            64,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            328,
            116,
            64,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "ScatterBrain_high",
          "active": 1,
          "appearance": 0,
          "fontsize": 11,
          "fontname": "Arial",
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Highest permitted output note, inclusive. C3 = MIDI 60. Existing chords retain their original pitches until released.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "High Note",
              "parameter_shortname": "High",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                127
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "C-2",
                "C#-2",
                "D-2",
                "D#-2",
                "E-2",
                "F-2",
                "F#-2",
                "G-2",
                "G#-2",
                "A-2",
                "A#-2",
                "B-2",
                "C-1",
                "C#-1",
                "D-1",
                "D#-1",
                "E-1",
                "F-1",
                "F#-1",
                "G-1",
                "G#-1",
                "A-1",
                "A#-1",
                "B-1",
                "C0",
                "C#0",
                "D0",
                "D#0",
                "E0",
                "F0",
                "F#0",
                "G0",
                "G#0",
                "A0",
                "A#0",
                "B0",
                "C1",
                "C#1",
                "D1",
                "D#1",
                "E1",
                "F1",
                "F#1",
                "G1",
                "G#1",
                "A1",
                "A#1",
                "B1",
                "C2",
                "C#2",
                "D2",
                "D#2",
                "E2",
                "F2",
                "F#2",
                "G2",
                "G#2",
                "A2",
                "A#2",
                "B2",
                "C3",
                "C#3",
                "D3",
                "D#3",
                "E3",
                "F3",
                "F#3",
                "G3",
                "G#3",
                "A3",
                "A#3",
                "B3",
                "C4",
                "C#4",
                "D4",
                "D#4",
                "E4",
                "F4",
                "F#4",
                "G4",
                "G#4",
                "A4",
                "A#4",
                "B4",
                "C5",
                "C#5",
                "D5",
                "D#5",
                "E5",
                "F5",
                "F#5",
                "G5",
                "G#5",
                "A5",
                "A#5",
                "B5",
                "C6",
                "C#6",
                "D6",
                "D#6",
                "E6",
                "F6",
                "F#6",
                "G6",
                "G#6",
                "A6",
                "A#6",
                "B6",
                "C7",
                "C#7",
                "D7",
                "D#7",
                "E7",
                "F7",
                "F#7",
                "G7",
                "G#7",
                "A7",
                "A#7",
                "B7",
                "C8",
                "C#8",
                "D8",
                "D#8",
                "E8",
                "F8",
                "F#8",
                "G8"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "high-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            300,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend high"
        }
      },
      {
        "box": {
          "id": "root-label",
          "maxclass": "comment",
          "patching_rect": [
            400,
            96,
            112,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            400,
            96,
            112,
            16
          ],
          "text": "ROOT",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "root",
          "maxclass": "live.numbox",
          "patching_rect": [
            400,
            116,
            112,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            400,
            116,
            112,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "ScatterBrain_root",
          "active": 1,
          "appearance": 0,
          "fontsize": 11,
          "fontname": "Arial",
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Drag up/down to choose the scale root. Changes apply to the next input Note On.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Root",
              "parameter_shortname": "Root",
              "parameter_mmin": 0,
              "parameter_mmax": 11,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "C",
                "C#",
                "D",
                "D#",
                "E",
                "F",
                "F#",
                "G",
                "G#",
                "A",
                "A#",
                "B"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "root-message",
          "maxclass": "newobj",
          "patching_rect": [
            245,
            300,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend root"
        }
      },
      {
        "box": {
          "id": "scale-label",
          "maxclass": "comment",
          "patching_rect": [
            520,
            96,
            148,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            520,
            96,
            148,
            16
          ],
          "text": "SCALE",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "scale",
          "maxclass": "live.numbox",
          "patching_rect": [
            520,
            116,
            148,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            520,
            116,
            148,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "ScatterBrain_scale",
          "active": 1,
          "appearance": 0,
          "fontsize": 11,
          "fontname": "Arial",
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Drag up/down to choose the same scales as N Circles. Minor is natural minor, Pentatonic is major, and Diminished is half-whole.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Scale",
              "parameter_shortname": "Scale",
              "parameter_mmin": 0,
              "parameter_mmax": 7,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "Major",
                "Minor",
                "Dorian",
                "Pentatonic",
                "Chromatic",
                "Whole",
                "Diminished",
                "Messiaen 3"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "scale-message",
          "maxclass": "newobj",
          "patching_rect": [
            470,
            300,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend scale"
        }
      },
      {
        "box": {
          "id": "panic",
          "maxclass": "live.text",
          "patching_rect": [
            588,
            12,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            588,
            12,
            80,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "mode": 0,
          "text": "PANIC",
          "texton": "PANIC",
          "parameter_enable": 0,
          "parameter_mappable": 0,
          "varname": "ScatterBrain_Panic",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
          "fontface": 1,
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "activebgoncolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "activetextcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "activetextoncolor": [
            0.055,
            0.066,
            0.075,
            1
          ],
          "bgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "bgoncolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Release tracked notes and send Sustain Off, All Sound Off and All Notes Off on used channels."
        }
      },
      {
        "box": {
          "id": "field-status",
          "maxclass": "comment",
          "patching_rect": [
            256,
            148,
            256,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            256,
            148,
            256,
            16
          ],
          "text": "",
          "fontsize": 9,
          "fontname": "Arial",
          "textcolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "octave-label",
          "maxclass": "comment",
          "patching_rect": [
            520,
            148,
            148,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            520,
            148,
            148,
            16
          ],
          "text": "MIDI 60 = C3",
          "fontsize": 9,
          "fontname": "Arial",
          "textcolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "ignoreclick": 1,
          "textjustification": 2
        }
      },
      {
        "box": {
          "id": "midi-in",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            360,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "midiin"
        }
      },
      {
        "box": {
          "id": "engine",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            405,
            114,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "js scatter.brain.js"
        }
      },
      {
        "box": {
          "id": "midi-out",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            450,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "text": "midiout"
        }
      },
      {
        "box": {
          "id": "display-defer",
          "maxclass": "newobj",
          "patching_rect": [
            220,
            450,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "deferlow"
        }
      },
      {
        "box": {
          "id": "panic-message",
          "maxclass": "message",
          "patching_rect": [
            410,
            405,
            100,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "panic"
        }
      },
      {
        "box": {
          "id": "device-ready",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            540,
            90,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "text": "live.thisdevice"
        }
      },
      {
        "box": {
          "id": "ready-defer",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            580,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "deferlow"
        }
      },
      {
        "box": {
          "id": "init-order",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            620,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 4,
          "text": "t b b b b"
        }
      },
      {
        "box": {
          "id": "reset-message",
          "maxclass": "message",
          "patching_rect": [
            210,
            540,
            100,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "reset"
        }
      },
      {
        "box": {
          "id": "recall-values",
          "maxclass": "message",
          "patching_rect": [
            210,
            590,
            100,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "outputvalue"
        }
      },
      {
        "box": {
          "id": "device-path",
          "maxclass": "newobj",
          "patching_rect": [
            460,
            540,
            126,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "text": "live.path this_device"
        }
      },
      {
        "box": {
          "id": "active-observer",
          "maxclass": "newobj",
          "patching_rect": [
            460,
            580,
            138,
            22
          ],
          "numinlets": 2,
          "numoutlets": 2,
          "text": "live.observer is_active"
        }
      },
      {
        "box": {
          "id": "active-message",
          "maxclass": "newobj",
          "patching_rect": [
            460,
            620,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend active"
        }
      },
      {
        "box": {
          "id": "local-disable",
          "maxclass": "newobj",
          "patching_rect": [
            710,
            540,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "sel 0"
        }
      },
      {
        "box": {
          "id": "local-inactive",
          "maxclass": "message",
          "patching_rect": [
            710,
            580,
            100,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "0"
        }
      },
      {
        "box": {
          "id": "song-path",
          "maxclass": "newobj",
          "patching_rect": [
            460,
            700,
            108,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "text": "live.path live_set"
        }
      },
      {
        "box": {
          "id": "transport-observer",
          "maxclass": "newobj",
          "patching_rect": [
            460,
            740,
            144,
            22
          ],
          "numinlets": 2,
          "numoutlets": 2,
          "text": "live.observer is_playing"
        }
      },
      {
        "box": {
          "id": "transport-message",
          "maxclass": "newobj",
          "patching_rect": [
            460,
            780,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend transport"
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "seed",
            0
          ],
          "destination": [
            "seed-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "seed-message",
            0
          ],
          "destination": [
            "engine",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "seed-message",
            0
          ],
          "destination": [
            "field",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "mode",
            0
          ],
          "destination": [
            "mode-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mode-message",
            0
          ],
          "destination": [
            "engine",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "mode-message",
            0
          ],
          "destination": [
            "field",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "radius",
            0
          ],
          "destination": [
            "radius-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "radius-message",
            0
          ],
          "destination": [
            "engine",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "radius-message",
            0
          ],
          "destination": [
            "field",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "low",
            0
          ],
          "destination": [
            "low-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "low-message",
            0
          ],
          "destination": [
            "engine",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "low-message",
            0
          ],
          "destination": [
            "field",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "high",
            0
          ],
          "destination": [
            "high-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "high-message",
            0
          ],
          "destination": [
            "engine",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "high-message",
            0
          ],
          "destination": [
            "field",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "root",
            0
          ],
          "destination": [
            "root-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "root-message",
            0
          ],
          "destination": [
            "engine",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "root-message",
            0
          ],
          "destination": [
            "field",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "scale",
            0
          ],
          "destination": [
            "scale-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scale-message",
            0
          ],
          "destination": [
            "engine",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "scale-message",
            0
          ],
          "destination": [
            "field",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "field",
            0
          ],
          "destination": [
            "field-status",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "midi-in",
            0
          ],
          "destination": [
            "engine",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine",
            0
          ],
          "destination": [
            "midi-out",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine",
            1
          ],
          "destination": [
            "display-defer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "display-defer",
            0
          ],
          "destination": [
            "field",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "panic",
            0
          ],
          "destination": [
            "panic-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "panic-message",
            0
          ],
          "destination": [
            "engine",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "device-ready",
            0
          ],
          "destination": [
            "ready-defer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ready-defer",
            0
          ],
          "destination": [
            "init-order",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init-order",
            3
          ],
          "destination": [
            "reset-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reset-message",
            0
          ],
          "destination": [
            "engine",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init-order",
            2
          ],
          "destination": [
            "recall-values",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "seed",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mode",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "radius",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "low",
            0
          ],
          "order": 3
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "high",
            0
          ],
          "order": 4
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "root",
            0
          ],
          "order": 5
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "scale",
            0
          ],
          "order": 6
        }
      },
      {
        "patchline": {
          "source": [
            "init-order",
            1
          ],
          "destination": [
            "device-path",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "device-path",
            0
          ],
          "destination": [
            "active-observer",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "active-observer",
            0
          ],
          "destination": [
            "active-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "active-message",
            0
          ],
          "destination": [
            "engine",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "device-ready",
            1
          ],
          "destination": [
            "local-disable",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "local-disable",
            0
          ],
          "destination": [
            "local-inactive",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "local-inactive",
            0
          ],
          "destination": [
            "active-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init-order",
            0
          ],
          "destination": [
            "song-path",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "song-path",
            0
          ],
          "destination": [
            "transport-observer",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transport-observer",
            0
          ],
          "destination": [
            "transport-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transport-message",
            0
          ],
          "destination": [
            "engine",
            0
          ]
        }
      }
    ],
    "parameters": {
      "seed": [
        "Seed",
        "Seed",
        0
      ],
      "mode": [
        "Mode",
        "Mode",
        0
      ],
      "radius": [
        "Radius",
        "Radius",
        0
      ],
      "low": [
        "Low Note",
        "Low",
        0
      ],
      "high": [
        "High Note",
        "High",
        0
      ],
      "root": [
        "Root",
        "Root",
        0
      ],
      "scale": [
        "Scale",
        "Scale",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Scatter Brain",
          "parameters": [
            "seed",
            "mode",
            "radius",
            "low",
            "high",
            "root",
            "scale",
            "-"
          ]
        }
      },
      "inherited_shortname": 1
    },
    "dependency_cache": [
      {
        "name": "scatter.brain.ui.js",
        "patcherrelativepath": "../jsui",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "scatter.brain.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "scatter.brain.model.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      }
    ],
    "autosave": 0,
    "project": {
      "name": "Scatter Brain",
      "version": 1,
      "viewrect": [
        25,
        106,
        300,
        500
      ],
      "autoorganize": 1,
      "hideprojectwindow": 1,
      "showdependencies": 1,
      "autolocalize": 0,
      "contents": {
        "patchers": {}
      },
      "layout": {},
      "searchpath": {},
      "detailsvisible": 0,
      "amxdtype": 1835887981,
      "readonly": 0,
      "devpathtype": 0,
      "devpath": ".",
      "sortmode": 0,
      "viewmode": 0,
      "includepackages": 1
    },
    "latency": 0,
    "is_mpe": 0
  }
}
