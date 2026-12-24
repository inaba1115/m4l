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
      1400,
      1050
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
    "devicewidth": 1090,
    "description": "Guitar and bass fingerboard with scale colors and octave-specific MIDI note highlights",
    "digest": "Explore scales and tunings while MIDI passes through unchanged",
    "tags": "MIDI guitar bass fingerboard fretboard scale tuning visualizer",
    "bgcolor": [
      0.055,
      0.066,
      0.075,
      1
    ],
    "boxes": [
      {
        "box": {
          "id": "background",
          "maxclass": "panel",
          "patching_rect": [
            0,
            0,
            1090,
            36
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            1090,
            36
          ],
          "background": 1,
          "ignoreclick": 1,
          "border": 0,
          "rounded": 0,
          "bgcolor": [
            0.055,
            0.066,
            0.075,
            1
          ]
        }
      },
      {
        "box": {
          "id": "fingerboard",
          "maxclass": "jsui",
          "patching_rect": [
            0,
            36,
            1090,
            133
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            0,
            36,
            1090,
            133
          ],
          "filename": "fingerboard.ui.js",
          "varname": "Fingerboard_Display",
          "outlettype": [],
          "parameter_enable": 0,
          "border": 0,
          "ignoreclick": 1,
          "background": 1,
          "annotation": "String 1 is at the top. Fret 0 is open. Cyan marks roots and darker cyan marks scale tones. Held MIDI notes light every matching pitch and octave."
        }
      },
      {
        "box": {
          "id": "title",
          "maxclass": "comment",
          "patching_rect": [
            12,
            6,
            132,
            24
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            6,
            132,
            24
          ],
          "text": "FINGERBOARD",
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
          "id": "strings-label",
          "maxclass": "comment",
          "patching_rect": [
            160,
            11,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            160,
            11,
            52,
            16
          ],
          "text": "STRINGS",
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
          "id": "frets-label",
          "maxclass": "comment",
          "patching_rect": [
            264,
            11,
            64,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            264,
            11,
            64,
            16
          ],
          "text": "LAST FRET",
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
          "id": "root-label",
          "maxclass": "comment",
          "patching_rect": [
            392,
            11,
            36,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            392,
            11,
            36,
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
          "id": "scale-label",
          "maxclass": "comment",
          "patching_rect": [
            488,
            11,
            40,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            488,
            11,
            40,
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
          "id": "preset-label",
          "maxclass": "comment",
          "patching_rect": [
            652,
            11,
            92,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            652,
            11,
            92,
            16
          ],
          "text": "TUNING PRESET",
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
          "id": "strings",
          "maxclass": "live.numbox",
          "patching_rect": [
            216,
            8,
            40,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            216,
            8,
            40,
            22
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_strings",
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Strings",
              "parameter_shortname": "Strings",
              "parameter_mmin": 1,
              "parameter_mmax": 8,
              "parameter_initial": [
                6
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 0,
              "parameter_defer": 1
            }
          },
          "annotation": "Show 1-8 strings. String 1 stays at the top; hidden lower-string tunings are retained."
        }
      },
      {
        "box": {
          "id": "frets",
          "maxclass": "live.numbox",
          "patching_rect": [
            332,
            8,
            44,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            332,
            8,
            44,
            22
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_frets",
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Last Fret",
              "parameter_shortname": "Frets",
              "parameter_mmin": 12,
              "parameter_mmax": 24,
              "parameter_initial": [
                15
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 0,
              "parameter_defer": 1
            }
          },
          "annotation": "Show frets 0 through this number, inclusive. Open strings are always visible."
        }
      },
      {
        "box": {
          "id": "root",
          "maxclass": "live.numbox",
          "patching_rect": [
            432,
            8,
            48,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            432,
            8,
            48,
            22
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_root",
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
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
          },
          "annotation": "Drag up/down to choose the root pitch class. Shift-drag for finer control. Changes scale colors only, not MIDI."
        }
      },
      {
        "box": {
          "id": "scale",
          "maxclass": "live.numbox",
          "patching_rect": [
            532,
            8,
            104,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            532,
            8,
            104,
            22
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_scale",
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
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
          },
          "annotation": "Drag up/down to choose a named scale. Shift-drag for finer control. Minor is natural minor; Pentatonic is major; Diminished is half-whole."
        }
      },
      {
        "box": {
          "id": "preset",
          "maxclass": "umenu",
          "patching_rect": [
            748,
            8,
            128,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "presentation": 1,
          "presentation_rect": [
            748,
            8,
            128,
            22
          ],
          "varname": "Fingerboard_Preset",
          "outlettype": [
            "int",
            "",
            ""
          ],
          "parameter_enable": 0,
          "parameter_mappable": 0,
          "fontsize": 11,
          "fontname": "Arial",
          "menumode": 0,
          "arrow": 1,
          "allowdrag": 0,
          "autopopulate": 0,
          "applycolors": 1,
          "items": [
            "8 String Guitar",
            ",",
            "7 String Guitar",
            ",",
            "6 String Guitar",
            ",",
            "5 String Bass",
            ",",
            "4 String Bass"
          ],
          "bgfillcolor": [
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
          "color": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "elementcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "annotation": "Apply a guitar or bass tuning. Custom means the active strings do not match any preset."
        }
      },
      {
        "box": {
          "id": "preset-custom",
          "maxclass": "comment",
          "patching_rect": [
            750,
            10,
            106,
            18
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            750,
            10,
            106,
            18
          ],
          "text": "Custom",
          "fontsize": 11,
          "fontname": "Arial",
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "ignoreclick": 1,
          "varname": "Fingerboard_Custom",
          "hidden": 1,
          "bgcolor": [
            0.09,
            0.106,
            0.118,
            1
          ]
        }
      },
      {
        "box": {
          "id": "legend-root-marker",
          "maxclass": "panel",
          "patching_rect": [
            892,
            15,
            8,
            8
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            892,
            15,
            8,
            8
          ],
          "background": 0,
          "ignoreclick": 1,
          "rounded": 0,
          "bgcolor": [
            0.08,
            0.41,
            0.45,
            1
          ],
          "border": 0,
          "bordercolor": [
            0.9098039215686274,
            0.9686274509803922,
            0.9803921568627451,
            1
          ]
        }
      },
      {
        "box": {
          "id": "legend-root",
          "maxclass": "comment",
          "patching_rect": [
            902,
            11,
            26,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            902,
            11,
            26,
            16
          ],
          "text": "Root",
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
          "id": "legend-scale-marker",
          "maxclass": "panel",
          "patching_rect": [
            932,
            15,
            8,
            8
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            932,
            15,
            8,
            8
          ],
          "background": 0,
          "ignoreclick": 1,
          "rounded": 0,
          "bgcolor": [
            0.085,
            0.25,
            0.28,
            1
          ],
          "border": 0,
          "bordercolor": [
            0.9098039215686274,
            0.9686274509803922,
            0.9803921568627451,
            1
          ]
        }
      },
      {
        "box": {
          "id": "legend-scale",
          "maxclass": "comment",
          "patching_rect": [
            942,
            11,
            30,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            942,
            11,
            30,
            16
          ],
          "text": "Scale",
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
          "id": "legend-held-marker",
          "maxclass": "panel",
          "patching_rect": [
            976,
            15,
            8,
            8
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            976,
            15,
            8,
            8
          ],
          "background": 0,
          "ignoreclick": 1,
          "rounded": 0,
          "bgcolor": [
            0.055,
            0.066,
            0.075,
            1
          ],
          "border": 1,
          "bordercolor": [
            0.9098039215686274,
            0.9686274509803922,
            0.9803921568627451,
            1
          ]
        }
      },
      {
        "box": {
          "id": "legend-held",
          "maxclass": "comment",
          "patching_rect": [
            986,
            11,
            26,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            986,
            11,
            26,
            16
          ],
          "text": "Held",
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
            1016,
            11,
            62,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            1016,
            11,
            62,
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
          "id": "tuning-label",
          "maxclass": "comment",
          "patching_rect": [
            28,
            36,
            56,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            28,
            36,
            56,
            16
          ],
          "text": "TUNING",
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
          "id": "tuning-1",
          "maxclass": "live.numbox",
          "patching_rect": [
            28,
            52,
            56,
            14
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            28,
            52,
            56,
            14
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_tuning_1",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "String 1 Tuning",
              "parameter_shortname": "String 1",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                64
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
          },
          "hidden": 0,
          "annotation": "Drag up/down to tune string 1; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning."
        }
      },
      {
        "box": {
          "id": "tuning-2",
          "maxclass": "live.numbox",
          "patching_rect": [
            28,
            66,
            56,
            14
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            28,
            66,
            56,
            14
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_tuning_2",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "String 2 Tuning",
              "parameter_shortname": "String 2",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                59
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
          },
          "hidden": 0,
          "annotation": "Drag up/down to tune string 2; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning."
        }
      },
      {
        "box": {
          "id": "tuning-3",
          "maxclass": "live.numbox",
          "patching_rect": [
            28,
            80,
            56,
            14
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            28,
            80,
            56,
            14
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_tuning_3",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "String 3 Tuning",
              "parameter_shortname": "String 3",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                55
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
          },
          "hidden": 0,
          "annotation": "Drag up/down to tune string 3; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning."
        }
      },
      {
        "box": {
          "id": "tuning-4",
          "maxclass": "live.numbox",
          "patching_rect": [
            28,
            94,
            56,
            14
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            28,
            94,
            56,
            14
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_tuning_4",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "String 4 Tuning",
              "parameter_shortname": "String 4",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                50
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
          },
          "hidden": 0,
          "annotation": "Drag up/down to tune string 4; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning."
        }
      },
      {
        "box": {
          "id": "tuning-5",
          "maxclass": "live.numbox",
          "patching_rect": [
            28,
            108,
            56,
            14
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            28,
            108,
            56,
            14
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_tuning_5",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "String 5 Tuning",
              "parameter_shortname": "String 5",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                45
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
          },
          "hidden": 0,
          "annotation": "Drag up/down to tune string 5; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning."
        }
      },
      {
        "box": {
          "id": "tuning-6",
          "maxclass": "live.numbox",
          "patching_rect": [
            28,
            122,
            56,
            14
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            28,
            122,
            56,
            14
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_tuning_6",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "String 6 Tuning",
              "parameter_shortname": "String 6",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                40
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
          },
          "hidden": 0,
          "annotation": "Drag up/down to tune string 6; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning."
        }
      },
      {
        "box": {
          "id": "tuning-7",
          "maxclass": "live.numbox",
          "patching_rect": [
            28,
            136,
            56,
            14
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            28,
            136,
            56,
            14
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_tuning_7",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "String 7 Tuning",
              "parameter_shortname": "String 7",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                35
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
          },
          "hidden": 1,
          "annotation": "Drag up/down to tune string 7; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning."
        }
      },
      {
        "box": {
          "id": "tuning-8",
          "maxclass": "live.numbox",
          "patching_rect": [
            28,
            150,
            56,
            14
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            28,
            150,
            56,
            14
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "Fingerboard_tuning_8",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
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
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "String 8 Tuning",
              "parameter_shortname": "String 8",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                30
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
          },
          "hidden": 1,
          "annotation": "Drag up/down to tune string 8; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning."
        }
      },
      {
        "box": {
          "id": "controls",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            230,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "text": "js fingerboard.controls.js"
        }
      },
      {
        "box": {
          "id": "view-patcher",
          "maxclass": "newobj",
          "patching_rect": [
            1060,
            680,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "thispatcher"
        }
      },
      {
        "box": {
          "id": "strings-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            290,
            120,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend string_count"
        }
      },
      {
        "box": {
          "id": "frets-message",
          "maxclass": "newobj",
          "patching_rect": [
            245,
            290,
            108,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend fret_count"
        }
      },
      {
        "box": {
          "id": "root-message",
          "maxclass": "newobj",
          "patching_rect": [
            470,
            290,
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
          "id": "scale-message",
          "maxclass": "newobj",
          "patching_rect": [
            695,
            290,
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
          "id": "preset-id",
          "maxclass": "newobj",
          "patching_rect": [
            920,
            250,
            85,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "+ 1"
        }
      },
      {
        "box": {
          "id": "preset-message",
          "maxclass": "newobj",
          "patching_rect": [
            920,
            290,
            126,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend choose_preset"
        }
      },
      {
        "box": {
          "id": "tuning-1-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            345,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend tuning 0"
        }
      },
      {
        "box": {
          "id": "tuning-2-message",
          "maxclass": "newobj",
          "patching_rect": [
            245,
            345,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend tuning 1"
        }
      },
      {
        "box": {
          "id": "tuning-3-message",
          "maxclass": "newobj",
          "patching_rect": [
            470,
            345,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend tuning 2"
        }
      },
      {
        "box": {
          "id": "tuning-4-message",
          "maxclass": "newobj",
          "patching_rect": [
            695,
            345,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend tuning 3"
        }
      },
      {
        "box": {
          "id": "tuning-5-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            390,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend tuning 4"
        }
      },
      {
        "box": {
          "id": "tuning-6-message",
          "maxclass": "newobj",
          "patching_rect": [
            245,
            390,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend tuning 5"
        }
      },
      {
        "box": {
          "id": "tuning-7-message",
          "maxclass": "newobj",
          "patching_rect": [
            470,
            390,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend tuning 6"
        }
      },
      {
        "box": {
          "id": "tuning-8-message",
          "maxclass": "newobj",
          "patching_rect": [
            695,
            390,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend tuning 7"
        }
      },
      {
        "box": {
          "id": "parameter-writes",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            445,
            552,
            22
          ],
          "numinlets": 1,
          "numoutlets": 11,
          "text": "route strings tuning-1 tuning-2 tuning-3 tuning-4 tuning-5 tuning-6 tuning-7 tuning-8 preset"
        }
      },
      {
        "box": {
          "id": "preset-match",
          "maxclass": "newobj",
          "patching_rect": [
            870,
            495,
            85,
            22
          ],
          "numinlets": 2,
          "numoutlets": 2,
          "text": "sel 0"
        }
      },
      {
        "box": {
          "id": "custom-show",
          "maxclass": "message",
          "patching_rect": [
            750,
            540,
            110,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "hidden 0"
        }
      },
      {
        "box": {
          "id": "custom-hide",
          "maxclass": "message",
          "patching_rect": [
            990,
            540,
            110,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "hidden 1"
        }
      },
      {
        "box": {
          "id": "preset-index",
          "maxclass": "newobj",
          "patching_rect": [
            870,
            540,
            85,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "- 1"
        }
      },
      {
        "box": {
          "id": "preset-set",
          "maxclass": "newobj",
          "patching_rect": [
            870,
            585,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend set"
        }
      },
      {
        "box": {
          "id": "midi-in",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            525,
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
          "id": "midi-out",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            580,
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
          "id": "monitor",
          "maxclass": "newobj",
          "patching_rect": [
            240,
            580,
            132,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "js fingerboard.midi.js"
        }
      },
      {
        "box": {
          "id": "display-defer",
          "maxclass": "newobj",
          "patching_rect": [
            240,
            620,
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
          "id": "device-ready",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            720,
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
            760,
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
            800,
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
            240,
            720,
            110,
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
            400,
            720,
            110,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "outputvalue"
        }
      },
      {
        "box": {
          "id": "custom-front",
          "maxclass": "message",
          "patching_rect": [
            1060,
            635,
            266,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "script bringtofront Fingerboard_Custom"
        }
      },
      {
        "box": {
          "id": "device-path",
          "maxclass": "newobj",
          "patching_rect": [
            570,
            720,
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
            570,
            760,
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
            570,
            800,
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
            800,
            720,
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
            800,
            760,
            110,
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
            1030,
            720,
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
            1030,
            760,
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
            1030,
            800,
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
            "controls",
            0
          ],
          "destination": [
            "fingerboard",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "controls",
            2
          ],
          "destination": [
            "view-patcher",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "strings",
            0
          ],
          "destination": [
            "strings-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "strings-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "frets",
            0
          ],
          "destination": [
            "frets-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "frets-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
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
            "controls",
            0
          ]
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
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "preset",
            0
          ],
          "destination": [
            "preset-id",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "preset-id",
            0
          ],
          "destination": [
            "preset-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "preset-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-1",
            0
          ],
          "destination": [
            "tuning-1-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-1-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-2",
            0
          ],
          "destination": [
            "tuning-2-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-2-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-3",
            0
          ],
          "destination": [
            "tuning-3-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-3-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-4",
            0
          ],
          "destination": [
            "tuning-4-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-4-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-5",
            0
          ],
          "destination": [
            "tuning-5-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-5-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-6",
            0
          ],
          "destination": [
            "tuning-6-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-6-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-7",
            0
          ],
          "destination": [
            "tuning-7-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-7-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-8",
            0
          ],
          "destination": [
            "tuning-8-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tuning-8-message",
            0
          ],
          "destination": [
            "controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "controls",
            1
          ],
          "destination": [
            "parameter-writes",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            0
          ],
          "destination": [
            "strings",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            1
          ],
          "destination": [
            "tuning-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            2
          ],
          "destination": [
            "tuning-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            3
          ],
          "destination": [
            "tuning-3",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            4
          ],
          "destination": [
            "tuning-4",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            5
          ],
          "destination": [
            "tuning-5",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            6
          ],
          "destination": [
            "tuning-6",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            7
          ],
          "destination": [
            "tuning-7",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            8
          ],
          "destination": [
            "tuning-8",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "parameter-writes",
            9
          ],
          "destination": [
            "preset-match",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "preset-match",
            0
          ],
          "destination": [
            "custom-show",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "preset-match",
            1
          ],
          "destination": [
            "preset-index",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "preset-index",
            0
          ],
          "destination": [
            "preset-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "preset-set",
            0
          ],
          "destination": [
            "preset",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "preset-match",
            1
          ],
          "destination": [
            "custom-hide",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "custom-show",
            0
          ],
          "destination": [
            "preset-custom",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "custom-hide",
            0
          ],
          "destination": [
            "preset-custom",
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
            "midi-out",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "midi-in",
            0
          ],
          "destination": [
            "monitor",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "monitor",
            0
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
            "fingerboard",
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
            "monitor",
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
            "custom-front",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "custom-front",
            0
          ],
          "destination": [
            "view-patcher",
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
            "strings",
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
            "frets",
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
            "root",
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
            "scale",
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
            "tuning-1",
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
            "tuning-2",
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
            "tuning-3",
            0
          ],
          "order": 6
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "tuning-4",
            0
          ],
          "order": 7
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "tuning-5",
            0
          ],
          "order": 8
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "tuning-6",
            0
          ],
          "order": 9
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "tuning-7",
            0
          ],
          "order": 10
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "tuning-8",
            0
          ],
          "order": 11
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
            "monitor",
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
            "monitor",
            0
          ]
        }
      }
    ],
    "parameters": {
      "strings": [
        "Strings",
        "Strings",
        0
      ],
      "frets": [
        "Last Fret",
        "Frets",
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
      "tuning-1": [
        "String 1 Tuning",
        "String 1",
        0
      ],
      "tuning-2": [
        "String 2 Tuning",
        "String 2",
        0
      ],
      "tuning-3": [
        "String 3 Tuning",
        "String 3",
        0
      ],
      "tuning-4": [
        "String 4 Tuning",
        "String 4",
        0
      ],
      "tuning-5": [
        "String 5 Tuning",
        "String 5",
        0
      ],
      "tuning-6": [
        "String 6 Tuning",
        "String 6",
        0
      ],
      "tuning-7": [
        "String 7 Tuning",
        "String 7",
        0
      ],
      "tuning-8": [
        "String 8 Tuning",
        "String 8",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Fingerboard",
          "parameters": [
            "strings",
            "frets",
            "root",
            "scale",
            "-",
            "-",
            "-",
            "-"
          ]
        },
        "1": {
          "index": 1,
          "name": "Tuning",
          "parameters": [
            "tuning-1",
            "tuning-2",
            "tuning-3",
            "tuning-4",
            "tuning-5",
            "tuning-6",
            "tuning-7",
            "tuning-8"
          ]
        }
      },
      "inherited_shortname": 1
    },
    "dependency_cache": [
      {
        "name": "fingerboard.ui.js",
        "patcherrelativepath": "../jsui",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "fingerboard.controls.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "fingerboard.midi.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      }
    ],
    "autosave": 0,
    "project": {
      "name": "Fingerboard",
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
