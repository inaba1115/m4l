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
      1280,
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
    "devicewidth": 590,
    "description": "Three scale polygons on a circle of fifths or chromatic circle, with incoming MIDI note highlights",
    "digest": "Compare scales and monitor notes while MIDI passes through unchanged",
    "tags": "MIDI scale circle fifths chromatic visualizer theory",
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
            590,
            169
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            590,
            169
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
          "id": "circle",
          "maxclass": "jsui",
          "patching_rect": [
            0,
            0,
            184,
            169
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            184,
            169
          ],
          "filename": "n.circles.ui.js",
          "varname": "NCircles_Display",
          "outlettype": [],
          "parameter_enable": 0,
          "border": 0,
          "ignoreclick": 1,
          "annotation": "C is at the top. Polygons follow the selected scales. Incoming notes light up regardless of scale; octaves share a label."
        }
      },
      {
        "box": {
          "id": "divider",
          "maxclass": "panel",
          "patching_rect": [
            184,
            12,
            1,
            145
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            184,
            12,
            1,
            145
          ],
          "background": 1,
          "ignoreclick": 1,
          "border": 0,
          "bgcolor": [
            0.19,
            0.23,
            0.25,
            1
          ]
        }
      },
      {
        "box": {
          "id": "title",
          "maxclass": "comment",
          "patching_rect": [
            200,
            12,
            108,
            24
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            200,
            12,
            108,
            24
          ],
          "text": "N CIRCLES",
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
            316,
            16,
            120,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            316,
            16,
            120,
            16
          ],
          "text": "MIDI VISUALIZER",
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
          "id": "order",
          "maxclass": "live.menu",
          "patching_rect": [
            452,
            12,
            126,
            24
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "presentation": 1,
          "presentation_rect": [
            452,
            12,
            126,
            24
          ],
          "outlettype": [
            "",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_order",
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
          "items": [
            "FIFTHS",
            ",",
            "CHROMATIC"
          ],
          "hltcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "hlttextcolor": [
            0.055,
            0.066,
            0.075,
            1
          ],
          "tricolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Circle Order",
              "parameter_shortname": "Order",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "FIFTHS",
                "CHROMATIC"
              ]
            }
          },
          "annotation": "Choose clockwise fifths (C G D...) or semitones (C C# D...). C stays at the top."
        }
      },
      {
        "box": {
          "id": "order-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            210,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend order"
        }
      },
      {
        "box": {
          "id": "transpose-order-message",
          "maxclass": "newobj",
          "patching_rect": [
            220,
            210,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend setorder"
        }
      },
      {
        "box": {
          "id": "scale-label",
          "maxclass": "comment",
          "patching_rect": [
            224,
            44,
            140,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            224,
            44,
            140,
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
          "id": "transpose-label",
          "maxclass": "comment",
          "patching_rect": [
            372,
            44,
            72,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            372,
            44,
            72,
            16
          ],
          "text": "TRANSPOSE",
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
            452,
            44,
            48,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            452,
            44,
            48,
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
          "id": "visibility-label",
          "maxclass": "comment",
          "patching_rect": [
            508,
            44,
            70,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            508,
            44,
            70,
            16
          ],
          "text": "VISIBILITY",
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
          "id": "slot-1",
          "maxclass": "comment",
          "patching_rect": [
            200,
            64,
            16,
            23
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            200,
            64,
            16,
            23
          ],
          "text": "1",
          "fontsize": 11,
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
          "id": "scale-1",
          "maxclass": "live.numbox",
          "patching_rect": [
            224,
            64,
            140,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            224,
            64,
            140,
            23
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_scale-1",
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
            0.22,
            0.88,
            0.89,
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Scale 1",
              "parameter_shortname": "Scale 1",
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
          "activeslidercolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "annotation": "Drag up or down to choose scale 1, even while the polygon is hidden. Minor is natural minor, Pentatonic is major and Diminished is half-whole."
        }
      },
      {
        "box": {
          "id": "transpose-1",
          "maxclass": "live.numbox",
          "patching_rect": [
            20,
            465,
            64,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 0,
          "presentation_rect": [
            372,
            64,
            64,
            23
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_transpose-1",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Transpose 1",
              "parameter_shortname": "Trans 1",
              "parameter_mmin": 0,
              "parameter_mmax": 11,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 0,
              "parameter_defer": 1
            }
          },
          "activeslidercolor": [
            0.066,
            0.264,
            0.267,
            1
          ],
          "annotation": "Transpose scale 1 by 0-11 semitones from C. Changes only the polygon; MIDI passes through unchanged."
        }
      },
      {
        "box": {
          "id": "transpose-1-editor",
          "maxclass": "jsui",
          "patching_rect": [
            372,
            64,
            64,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            372,
            64,
            64,
            23
          ],
          "filename": "n.circles.transpose.js",
          "varname": "NCircles_TransposeEditor1",
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 0,
          "border": 0,
          "annotation": "Click -/+ or drag the number vertically to move one circle position (fifths or semitones). Shift-drag for finer control. Double-click or Option/Alt-click the number to enter 0-11 semitones directly."
        }
      },
      {
        "box": {
          "id": "transpose-1-sync",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            510,
            90,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend setroot"
        }
      },
      {
        "box": {
          "id": "transpose-1-dialog",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            785,
            312,
            22
          ],
          "numinlets": 2,
          "numoutlets": 3,
          "text": "dialog @mode 0 @label \"Transpose 1 (0-11 semitones)\""
        }
      },
      {
        "box": {
          "id": "transpose-1-dialog-symbol",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            820,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "route symbol"
        }
      },
      {
        "box": {
          "id": "transpose-1-typed",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            855,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend typedroot"
        }
      },
      {
        "box": {
          "id": "root-1",
          "maxclass": "comment",
          "patching_rect": [
            452,
            64,
            48,
            23
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            452,
            64,
            48,
            23
          ],
          "text": "C",
          "fontsize": 11,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "hide-1",
          "maxclass": "live.text",
          "patching_rect": [
            508,
            64,
            70,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            508,
            64,
            70,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_hide-1",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
          "fontname": "Arial",
          "activebgcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "textcolor": [
            0.055,
            0.066,
            0.075,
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Hide 1",
              "parameter_shortname": "Hide 1",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "Shown",
                "Hidden"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "ON",
          "texton": "OFF",
          "fontface": 1,
          "activebgoncolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "activetextcolor": [
            0.055,
            0.066,
            0.075,
            1
          ],
          "activetextoncolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "bgcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "bgoncolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textoncolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Show or hide polygon 1. ON shows the polygon in its slot color. OFF keeps its scale and transpose."
        }
      },
      {
        "box": {
          "id": "scale-1-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            260,
            90,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend scale 0"
        }
      },
      {
        "box": {
          "id": "transpose-1-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            298,
            114,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend transpose 0"
        }
      },
      {
        "box": {
          "id": "hide-1-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            336,
            126,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend slot_hidden 0"
        }
      },
      {
        "box": {
          "id": "root-1-lookup",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            390,
            228,
            22
          ],
          "numinlets": 2,
          "numoutlets": 2,
          "text": "zl.lookup C C# D D# E F F# G G# A A# B"
        }
      },
      {
        "box": {
          "id": "root-1-set",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            428,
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
          "id": "slot-2",
          "maxclass": "comment",
          "patching_rect": [
            200,
            96,
            16,
            23
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            200,
            96,
            16,
            23
          ],
          "text": "2",
          "fontsize": 11,
          "fontname": "Arial",
          "textcolor": [
            0.3,
            0.59,
            1,
            1
          ],
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "scale-2",
          "maxclass": "live.numbox",
          "patching_rect": [
            224,
            96,
            140,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            224,
            96,
            140,
            23
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_scale-2",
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
            0.3,
            0.59,
            1,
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Scale 2",
              "parameter_shortname": "Scale 2",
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
          "activeslidercolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "annotation": "Drag up or down to choose scale 2, even while the polygon is hidden. Minor is natural minor, Pentatonic is major and Diminished is half-whole."
        }
      },
      {
        "box": {
          "id": "transpose-2",
          "maxclass": "live.numbox",
          "patching_rect": [
            420,
            465,
            64,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 0,
          "presentation_rect": [
            372,
            96,
            64,
            23
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_transpose-2",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Transpose 2",
              "parameter_shortname": "Trans 2",
              "parameter_mmin": 0,
              "parameter_mmax": 11,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 0,
              "parameter_defer": 1
            }
          },
          "activeslidercolor": [
            0.09,
            0.177,
            0.3,
            1
          ],
          "annotation": "Transpose scale 2 by 0-11 semitones from C. Changes only the polygon; MIDI passes through unchanged."
        }
      },
      {
        "box": {
          "id": "transpose-2-editor",
          "maxclass": "jsui",
          "patching_rect": [
            372,
            96,
            64,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            372,
            96,
            64,
            23
          ],
          "filename": "n.circles.transpose.js",
          "varname": "NCircles_TransposeEditor2",
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 0,
          "border": 0,
          "annotation": "Click -/+ or drag the number vertically to move one circle position (fifths or semitones). Shift-drag for finer control. Double-click or Option/Alt-click the number to enter 0-11 semitones directly."
        }
      },
      {
        "box": {
          "id": "transpose-2-sync",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            510,
            90,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend setroot"
        }
      },
      {
        "box": {
          "id": "transpose-2-dialog",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            785,
            312,
            22
          ],
          "numinlets": 2,
          "numoutlets": 3,
          "text": "dialog @mode 0 @label \"Transpose 2 (0-11 semitones)\""
        }
      },
      {
        "box": {
          "id": "transpose-2-dialog-symbol",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            820,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "route symbol"
        }
      },
      {
        "box": {
          "id": "transpose-2-typed",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            855,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend typedroot"
        }
      },
      {
        "box": {
          "id": "root-2",
          "maxclass": "comment",
          "patching_rect": [
            452,
            96,
            48,
            23
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            452,
            96,
            48,
            23
          ],
          "text": "C",
          "fontsize": 11,
          "fontname": "Arial",
          "textcolor": [
            0.3,
            0.59,
            1,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "hide-2",
          "maxclass": "live.text",
          "patching_rect": [
            508,
            96,
            70,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            508,
            96,
            70,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_hide-2",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
          "fontname": "Arial",
          "activebgcolor": [
            0.3,
            0.59,
            1,
            1
          ],
          "textcolor": [
            0.055,
            0.066,
            0.075,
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Hide 2",
              "parameter_shortname": "Hide 2",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "Shown",
                "Hidden"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "ON",
          "texton": "OFF",
          "fontface": 1,
          "activebgoncolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "activetextcolor": [
            0.055,
            0.066,
            0.075,
            1
          ],
          "activetextoncolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "bgcolor": [
            0.3,
            0.59,
            1,
            1
          ],
          "bgoncolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textoncolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Show or hide polygon 2. ON shows the polygon in its slot color. OFF keeps its scale and transpose."
        }
      },
      {
        "box": {
          "id": "scale-2-message",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            260,
            90,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend scale 1"
        }
      },
      {
        "box": {
          "id": "transpose-2-message",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            298,
            114,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend transpose 1"
        }
      },
      {
        "box": {
          "id": "hide-2-message",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            336,
            126,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend slot_hidden 1"
        }
      },
      {
        "box": {
          "id": "root-2-lookup",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            390,
            228,
            22
          ],
          "numinlets": 2,
          "numoutlets": 2,
          "text": "zl.lookup C C# D D# E F F# G G# A A# B"
        }
      },
      {
        "box": {
          "id": "root-2-set",
          "maxclass": "newobj",
          "patching_rect": [
            420,
            428,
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
          "id": "slot-3",
          "maxclass": "comment",
          "patching_rect": [
            200,
            128,
            16,
            23
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            200,
            128,
            16,
            23
          ],
          "text": "3",
          "fontsize": 11,
          "fontname": "Arial",
          "textcolor": [
            0.7,
            0.52,
            1,
            1
          ],
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "scale-3",
          "maxclass": "live.numbox",
          "patching_rect": [
            224,
            128,
            140,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            224,
            128,
            140,
            23
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_scale-3",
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
            0.7,
            0.52,
            1,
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Scale 3",
              "parameter_shortname": "Scale 3",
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
          "activeslidercolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "annotation": "Drag up or down to choose scale 3, even while the polygon is hidden. Minor is natural minor, Pentatonic is major and Diminished is half-whole."
        }
      },
      {
        "box": {
          "id": "transpose-3",
          "maxclass": "live.numbox",
          "patching_rect": [
            820,
            465,
            64,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 0,
          "presentation_rect": [
            372,
            128,
            64,
            23
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_transpose-3",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Transpose 3",
              "parameter_shortname": "Trans 3",
              "parameter_mmin": 0,
              "parameter_mmax": 11,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 0,
              "parameter_defer": 1
            }
          },
          "activeslidercolor": [
            0.21,
            0.156,
            0.3,
            1
          ],
          "annotation": "Transpose scale 3 by 0-11 semitones from C. Changes only the polygon; MIDI passes through unchanged."
        }
      },
      {
        "box": {
          "id": "transpose-3-editor",
          "maxclass": "jsui",
          "patching_rect": [
            372,
            128,
            64,
            23
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            372,
            128,
            64,
            23
          ],
          "filename": "n.circles.transpose.js",
          "varname": "NCircles_TransposeEditor3",
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 0,
          "border": 0,
          "annotation": "Click -/+ or drag the number vertically to move one circle position (fifths or semitones). Shift-drag for finer control. Double-click or Option/Alt-click the number to enter 0-11 semitones directly."
        }
      },
      {
        "box": {
          "id": "transpose-3-sync",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            510,
            90,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend setroot"
        }
      },
      {
        "box": {
          "id": "transpose-3-dialog",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            785,
            312,
            22
          ],
          "numinlets": 2,
          "numoutlets": 3,
          "text": "dialog @mode 0 @label \"Transpose 3 (0-11 semitones)\""
        }
      },
      {
        "box": {
          "id": "transpose-3-dialog-symbol",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            820,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "route symbol"
        }
      },
      {
        "box": {
          "id": "transpose-3-typed",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            855,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend typedroot"
        }
      },
      {
        "box": {
          "id": "root-3",
          "maxclass": "comment",
          "patching_rect": [
            452,
            128,
            48,
            23
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            452,
            128,
            48,
            23
          ],
          "text": "C",
          "fontsize": 11,
          "fontname": "Arial",
          "textcolor": [
            0.7,
            0.52,
            1,
            1
          ],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "hide-3",
          "maxclass": "live.text",
          "patching_rect": [
            508,
            128,
            70,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            508,
            128,
            70,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NCircles_hide-3",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
          "fontname": "Arial",
          "activebgcolor": [
            0.7,
            0.52,
            1,
            1
          ],
          "textcolor": [
            0.055,
            0.066,
            0.075,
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Hide 3",
              "parameter_shortname": "Hide 3",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "Shown",
                "Hidden"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "ON",
          "texton": "OFF",
          "fontface": 1,
          "activebgoncolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "activetextcolor": [
            0.055,
            0.066,
            0.075,
            1
          ],
          "activetextoncolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "bgcolor": [
            0.7,
            0.52,
            1,
            1
          ],
          "bgoncolor": [
            0.09,
            0.106,
            0.118,
            1
          ],
          "textoncolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Show or hide polygon 3. ON shows the polygon in its slot color. OFF keeps its scale and transpose."
        }
      },
      {
        "box": {
          "id": "scale-3-message",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            260,
            90,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend scale 2"
        }
      },
      {
        "box": {
          "id": "transpose-3-message",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            298,
            114,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend transpose 2"
        }
      },
      {
        "box": {
          "id": "hide-3-message",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            336,
            126,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend slot_hidden 2"
        }
      },
      {
        "box": {
          "id": "root-3-lookup",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            390,
            228,
            22
          ],
          "numinlets": 2,
          "numoutlets": 2,
          "text": "zl.lookup C C# D D# E F F# G G# A A# B"
        }
      },
      {
        "box": {
          "id": "root-3-set",
          "maxclass": "newobj",
          "patching_rect": [
            820,
            428,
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
            495,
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
            545,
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
            220,
            545,
            120,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "js n.circles.midi.js"
        }
      },
      {
        "box": {
          "id": "display-defer",
          "maxclass": "newobj",
          "patching_rect": [
            220,
            585,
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
            620,
            495,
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
            620,
            535,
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
            620,
            575,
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
            20,
            660,
            95,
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
            180,
            660,
            95,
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
            620,
            650,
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
            620,
            690,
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
            620,
            730,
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
            870,
            535,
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
            870,
            575,
            95,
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
            950,
            650,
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
            950,
            690,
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
            950,
            730,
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
            "order",
            0
          ],
          "destination": [
            "order-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "order-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "order",
            0
          ],
          "destination": [
            "transpose-order-message",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1-editor",
            0
          ],
          "destination": [
            "transpose-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1",
            0
          ],
          "destination": [
            "transpose-1-sync",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1-sync",
            0
          ],
          "destination": [
            "transpose-1-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-order-message",
            0
          ],
          "destination": [
            "transpose-1-editor",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1-editor",
            1
          ],
          "destination": [
            "transpose-1-dialog",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1-dialog",
            0
          ],
          "destination": [
            "transpose-1-dialog-symbol",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1-dialog-symbol",
            0
          ],
          "destination": [
            "transpose-1-typed",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1-typed",
            0
          ],
          "destination": [
            "transpose-1-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scale-1",
            0
          ],
          "destination": [
            "scale-1-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "scale-1-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1",
            0
          ],
          "destination": [
            "transpose-1-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hide-1",
            0
          ],
          "destination": [
            "hide-1-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "hide-1-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-1",
            0
          ],
          "destination": [
            "root-1-lookup",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "root-1-lookup",
            0
          ],
          "destination": [
            "root-1-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "root-1-set",
            0
          ],
          "destination": [
            "root-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2-editor",
            0
          ],
          "destination": [
            "transpose-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2",
            0
          ],
          "destination": [
            "transpose-2-sync",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2-sync",
            0
          ],
          "destination": [
            "transpose-2-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-order-message",
            0
          ],
          "destination": [
            "transpose-2-editor",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2-editor",
            1
          ],
          "destination": [
            "transpose-2-dialog",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2-dialog",
            0
          ],
          "destination": [
            "transpose-2-dialog-symbol",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2-dialog-symbol",
            0
          ],
          "destination": [
            "transpose-2-typed",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2-typed",
            0
          ],
          "destination": [
            "transpose-2-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scale-2",
            0
          ],
          "destination": [
            "scale-2-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "scale-2-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2",
            0
          ],
          "destination": [
            "transpose-2-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hide-2",
            0
          ],
          "destination": [
            "hide-2-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "hide-2-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-2",
            0
          ],
          "destination": [
            "root-2-lookup",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "root-2-lookup",
            0
          ],
          "destination": [
            "root-2-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "root-2-set",
            0
          ],
          "destination": [
            "root-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3-editor",
            0
          ],
          "destination": [
            "transpose-3",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3",
            0
          ],
          "destination": [
            "transpose-3-sync",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3-sync",
            0
          ],
          "destination": [
            "transpose-3-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-order-message",
            0
          ],
          "destination": [
            "transpose-3-editor",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3-editor",
            1
          ],
          "destination": [
            "transpose-3-dialog",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3-dialog",
            0
          ],
          "destination": [
            "transpose-3-dialog-symbol",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3-dialog-symbol",
            0
          ],
          "destination": [
            "transpose-3-typed",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3-typed",
            0
          ],
          "destination": [
            "transpose-3-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scale-3",
            0
          ],
          "destination": [
            "scale-3-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "scale-3-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3",
            0
          ],
          "destination": [
            "transpose-3-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hide-3",
            0
          ],
          "destination": [
            "hide-3-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "hide-3-message",
            0
          ],
          "destination": [
            "circle",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-3",
            0
          ],
          "destination": [
            "root-3-lookup",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "root-3-lookup",
            0
          ],
          "destination": [
            "root-3-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "root-3-set",
            0
          ],
          "destination": [
            "root-3",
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
            "circle",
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
            "order",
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
            "scale-1",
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
            "transpose-1",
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
            "hide-1",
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
            "scale-2",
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
            "transpose-2",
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
            "hide-2",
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
            "scale-3",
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
            "transpose-3",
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
            "hide-3",
            0
          ],
          "order": 9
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
      "order": [
        "Circle Order",
        "Order",
        0
      ],
      "scale-1": [
        "Scale 1",
        "Scale 1",
        0
      ],
      "transpose-1": [
        "Transpose 1",
        "Trans 1",
        0
      ],
      "hide-1": [
        "Hide 1",
        "Hide 1",
        0
      ],
      "scale-2": [
        "Scale 2",
        "Scale 2",
        0
      ],
      "transpose-2": [
        "Transpose 2",
        "Trans 2",
        0
      ],
      "hide-2": [
        "Hide 2",
        "Hide 2",
        0
      ],
      "scale-3": [
        "Scale 3",
        "Scale 3",
        0
      ],
      "transpose-3": [
        "Transpose 3",
        "Trans 3",
        0
      ],
      "hide-3": [
        "Hide 3",
        "Hide 3",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Scales",
          "parameters": [
            "order",
            "scale-1",
            "transpose-1",
            "scale-2",
            "transpose-2",
            "scale-3",
            "transpose-3",
            "-"
          ]
        },
        "1": {
          "index": 1,
          "name": "Visibility",
          "parameters": [
            "hide-1",
            "hide-2",
            "hide-3",
            "-",
            "-",
            "-",
            "-",
            "-"
          ]
        }
      },
      "inherited_shortname": 1
    },
    "dependency_cache": [
      {
        "name": "n.circles.ui.js",
        "patcherrelativepath": "../jsui",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "n.circles.transpose.js",
        "patcherrelativepath": "../jsui",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "n.circles.midi.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      }
    ],
    "autosave": 0,
    "project": {
      "name": "N Circles",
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
