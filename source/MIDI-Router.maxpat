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
      980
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
    "devicewidth": 720,
    "description": "Route one input MIDI note by drop, unicast, multicast, or broadcast rules",
    "digest": "Route one pitch while all other MIDI passes through unchanged",
    "tags": "MIDI note router drop unicast multicast broadcast random",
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
            720,
            169
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            720,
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
          "id": "title",
          "maxclass": "comment",
          "patching_rect": [
            12,
            12,
            124,
            24
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            12,
            124,
            24
          ],
          "text": "MIDI ROUTER",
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
            144,
            16,
            196,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            144,
            16,
            196,
            16
          ],
          "text": "SELECTIVE NOTE ROUTING",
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
          "id": "input-note-label",
          "maxclass": "comment",
          "patching_rect": [
            12,
            52,
            104,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            52,
            104,
            16
          ],
          "text": "INPUT NOTE",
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
          "id": "input-note",
          "maxclass": "live.numbox",
          "patching_rect": [
            12,
            72,
            104,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            12,
            72,
            104,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_input_note",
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
              "parameter_longname": "Input Note",
              "parameter_shortname": "Input",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                60
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Only this MIDI pitch is routed. C3 is MIDI note 60 in Live; every other pitch passes through unchanged."
        }
      },
      {
        "box": {
          "id": "mode-label",
          "maxclass": "comment",
          "patching_rect": [
            12,
            104,
            104,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            104,
            104,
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
          "maxclass": "live.menu",
          "patching_rect": [
            12,
            124,
            104,
            24
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "presentation": 1,
          "presentation_rect": [
            12,
            124,
            104,
            24
          ],
          "outlettype": [
            "",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mode",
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
            "Drop",
            ",",
            "Unicast",
            ",",
            "Multicast",
            ",",
            "Broadcast"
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
              "parameter_longname": "Mode",
              "parameter_shortname": "Mode",
              "parameter_mmin": 0,
              "parameter_mmax": 3,
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_defer": 1,
              "parameter_enum": [
                "Drop",
                "Unicast",
                "Multicast",
                "Broadcast"
              ]
            }
          },
          "annotation": "Drop removes the selected note; Unicast changes it to one note; Multicast and Broadcast can emit all targets or one random target."
        }
      },
      {
        "box": {
          "id": "panic-button",
          "maxclass": "live.text",
          "patching_rect": [
            628,
            12,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            628,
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
          "varname": "MIDIRouter_panic",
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
          "textoffcolor": [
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
          "annotation": "Release tracked routed and pass-through notes, clear ownership, and send Sustain Off / All Sound Off / All Notes Off on every seen channel."
        }
      },
      {
        "box": {
          "id": "header-rule",
          "maxclass": "panel",
          "patching_rect": [
            12,
            44,
            696,
            1
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            44,
            696,
            1
          ],
          "background": 1,
          "ignoreclick": 1,
          "border": 0,
          "rounded": 0,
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
          "id": "view-divider",
          "maxclass": "panel",
          "patching_rect": [
            132,
            52,
            1,
            104
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            132,
            52,
            1,
            104
          ],
          "background": 1,
          "ignoreclick": 1,
          "border": 0,
          "rounded": 0,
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
          "id": "drop-title",
          "maxclass": "comment",
          "patching_rect": [
            148,
            72,
            560,
            24
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            148,
            72,
            560,
            24
          ],
          "text": "DROP MATCHING NOTES",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_drop_title",
          "hidden": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "drop-caption",
          "maxclass": "comment",
          "patching_rect": [
            148,
            104,
            560,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            148,
            104,
            560,
            16
          ],
          "text": "The matching Note On and its Note Off are both discarded.",
          "fontsize": 9,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_drop_caption",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "unicast-note-label",
          "maxclass": "comment",
          "patching_rect": [
            148,
            52,
            104,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            148,
            52,
            104,
            16
          ],
          "text": "OUTPUT NOTE",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_unicast_note_label",
          "hidden": 0
        }
      },
      {
        "box": {
          "id": "unicast-note",
          "maxclass": "live.numbox",
          "patching_rect": [
            148,
            72,
            104,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            148,
            72,
            104,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_unicast_note",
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
              "parameter_longname": "Unicast Note",
              "parameter_shortname": "Uni Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                60
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Replace the selected input pitch with this one pitch. Velocity, channel, and Note On/Off timing are preserved.",
          "hidden": 0
        }
      },
      {
        "box": {
          "id": "unicast-caption",
          "maxclass": "comment",
          "patching_rect": [
            268,
            76,
            220,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            268,
            76,
            220,
            16
          ],
          "text": "ONE INPUT  →  ONE OUTPUT",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_unicast_caption",
          "hidden": 0,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "multicast-random-label",
          "maxclass": "comment",
          "patching_rect": [
            148,
            52,
            80,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            148,
            52,
            80,
            16
          ],
          "text": "OUTPUT",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_random_label",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-random",
          "maxclass": "live.text",
          "patching_rect": [
            148,
            72,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            148,
            72,
            80,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_multicast_random",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast Random",
              "parameter_shortname": "MC Random",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "ALL",
          "texton": "RANDOM",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Off emits every enabled unique target. On chooses one enabled unique target uniformly for each Note On.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-random-caption",
          "maxclass": "comment",
          "patching_rect": [
            148,
            108,
            80,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            148,
            108,
            80,
            16
          ],
          "text": "PER NOTE",
          "fontsize": 9,
          "fontname": "Arial",
          "textcolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_random_caption",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-1-label",
          "maxclass": "comment",
          "patching_rect": [
            236,
            52,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            236,
            52,
            52,
            16
          ],
          "text": "1",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_1_label",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "mc1_enable",
          "maxclass": "live.text",
          "patching_rect": [
            236,
            72,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            236,
            72,
            52,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc1_enable",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast 1 Enable",
              "parameter_shortname": "MC1 On",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Enable multicast target 1. Disabled targets retain their saved pitch.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "mc1_note",
          "maxclass": "live.numbox",
          "patching_rect": [
            236,
            104,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            236,
            104,
            52,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc1_note",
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
              "parameter_longname": "Multicast 1 Note",
              "parameter_shortname": "MC1 Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                60
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Output pitch for multicast target 1. Duplicate enabled pitches sound only once.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-2-label",
          "maxclass": "comment",
          "patching_rect": [
            296,
            52,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            296,
            52,
            52,
            16
          ],
          "text": "2",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_2_label",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "mc2_enable",
          "maxclass": "live.text",
          "patching_rect": [
            296,
            72,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            296,
            72,
            52,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc2_enable",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast 2 Enable",
              "parameter_shortname": "MC2 On",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Enable multicast target 2. Disabled targets retain their saved pitch.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "mc2_note",
          "maxclass": "live.numbox",
          "patching_rect": [
            296,
            104,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            296,
            104,
            52,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc2_note",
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
              "parameter_longname": "Multicast 2 Note",
              "parameter_shortname": "MC2 Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                61
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Output pitch for multicast target 2. Duplicate enabled pitches sound only once.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-3-label",
          "maxclass": "comment",
          "patching_rect": [
            356,
            52,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            356,
            52,
            52,
            16
          ],
          "text": "3",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_3_label",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "mc3_enable",
          "maxclass": "live.text",
          "patching_rect": [
            356,
            72,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            356,
            72,
            52,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc3_enable",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast 3 Enable",
              "parameter_shortname": "MC3 On",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Enable multicast target 3. Disabled targets retain their saved pitch.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "mc3_note",
          "maxclass": "live.numbox",
          "patching_rect": [
            356,
            104,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            356,
            104,
            52,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc3_note",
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
              "parameter_longname": "Multicast 3 Note",
              "parameter_shortname": "MC3 Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                62
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Output pitch for multicast target 3. Duplicate enabled pitches sound only once.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-4-label",
          "maxclass": "comment",
          "patching_rect": [
            416,
            52,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            416,
            52,
            52,
            16
          ],
          "text": "4",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_4_label",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "mc4_enable",
          "maxclass": "live.text",
          "patching_rect": [
            416,
            72,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            416,
            72,
            52,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc4_enable",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast 4 Enable",
              "parameter_shortname": "MC4 On",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Enable multicast target 4. Disabled targets retain their saved pitch.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "mc4_note",
          "maxclass": "live.numbox",
          "patching_rect": [
            416,
            104,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            416,
            104,
            52,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc4_note",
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
              "parameter_longname": "Multicast 4 Note",
              "parameter_shortname": "MC4 Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                63
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Output pitch for multicast target 4. Duplicate enabled pitches sound only once.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-5-label",
          "maxclass": "comment",
          "patching_rect": [
            476,
            52,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            476,
            52,
            52,
            16
          ],
          "text": "5",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_5_label",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "mc5_enable",
          "maxclass": "live.text",
          "patching_rect": [
            476,
            72,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            476,
            72,
            52,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc5_enable",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast 5 Enable",
              "parameter_shortname": "MC5 On",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Enable multicast target 5. Disabled targets retain their saved pitch.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "mc5_note",
          "maxclass": "live.numbox",
          "patching_rect": [
            476,
            104,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            476,
            104,
            52,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc5_note",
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
              "parameter_longname": "Multicast 5 Note",
              "parameter_shortname": "MC5 Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                64
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Output pitch for multicast target 5. Duplicate enabled pitches sound only once.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-6-label",
          "maxclass": "comment",
          "patching_rect": [
            536,
            52,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            536,
            52,
            52,
            16
          ],
          "text": "6",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_6_label",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "mc6_enable",
          "maxclass": "live.text",
          "patching_rect": [
            536,
            72,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            536,
            72,
            52,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc6_enable",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast 6 Enable",
              "parameter_shortname": "MC6 On",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Enable multicast target 6. Disabled targets retain their saved pitch.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "mc6_note",
          "maxclass": "live.numbox",
          "patching_rect": [
            536,
            104,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            536,
            104,
            52,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc6_note",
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
              "parameter_longname": "Multicast 6 Note",
              "parameter_shortname": "MC6 Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                65
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Output pitch for multicast target 6. Duplicate enabled pitches sound only once.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-7-label",
          "maxclass": "comment",
          "patching_rect": [
            596,
            52,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            596,
            52,
            52,
            16
          ],
          "text": "7",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_7_label",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "mc7_enable",
          "maxclass": "live.text",
          "patching_rect": [
            596,
            72,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            596,
            72,
            52,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc7_enable",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast 7 Enable",
              "parameter_shortname": "MC7 On",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Enable multicast target 7. Disabled targets retain their saved pitch.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "mc7_note",
          "maxclass": "live.numbox",
          "patching_rect": [
            596,
            104,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            596,
            104,
            52,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc7_note",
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
              "parameter_longname": "Multicast 7 Note",
              "parameter_shortname": "MC7 Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                66
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Output pitch for multicast target 7. Duplicate enabled pitches sound only once.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "multicast-8-label",
          "maxclass": "comment",
          "patching_rect": [
            656,
            52,
            52,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            656,
            52,
            52,
            16
          ],
          "text": "8",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_multicast_8_label",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "mc8_enable",
          "maxclass": "live.text",
          "patching_rect": [
            656,
            72,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            656,
            72,
            52,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc8_enable",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Multicast 8 Enable",
              "parameter_shortname": "MC8 On",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Enable multicast target 8. Disabled targets retain their saved pitch.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "mc8_note",
          "maxclass": "live.numbox",
          "patching_rect": [
            656,
            104,
            52,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            656,
            104,
            52,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_mc8_note",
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
              "parameter_longname": "Multicast 8 Note",
              "parameter_shortname": "MC8 Note",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                67
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Output pitch for multicast target 8. Duplicate enabled pitches sound only once.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "broadcast-low-label",
          "maxclass": "comment",
          "patching_rect": [
            148,
            52,
            104,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            148,
            52,
            104,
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
          "ignoreclick": 1,
          "varname": "MIDIRouter_broadcast_low_label",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "broadcast-low",
          "maxclass": "live.numbox",
          "patching_rect": [
            148,
            72,
            104,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            148,
            72,
            104,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_broadcast_low",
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
              "parameter_longname": "Broadcast Low",
              "parameter_shortname": "BC Low",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                60
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Inclusive lower broadcast endpoint. The engine normalizes reversed endpoints defensively.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "broadcast-range-mark",
          "maxclass": "comment",
          "patching_rect": [
            252,
            72,
            32,
            24
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            252,
            72,
            32,
            24
          ],
          "text": "→",
          "fontsize": 16,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_broadcast_range_mark",
          "hidden": 1,
          "fontface": 1,
          "textjustification": 1
        }
      },
      {
        "box": {
          "id": "broadcast-high-label",
          "maxclass": "comment",
          "patching_rect": [
            284,
            52,
            104,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            284,
            52,
            104,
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
          "ignoreclick": 1,
          "varname": "MIDIRouter_broadcast_high_label",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "broadcast-high",
          "maxclass": "live.numbox",
          "patching_rect": [
            284,
            72,
            104,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            284,
            72,
            104,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_broadcast_high",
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
              "parameter_longname": "Broadcast High",
              "parameter_shortname": "BC High",
              "parameter_mmin": 0,
              "parameter_mmax": 127,
              "parameter_initial": [
                72
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 8,
              "parameter_defer": 1
            }
          },
          "annotation": "Inclusive upper broadcast endpoint. The engine normalizes reversed endpoints defensively.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "broadcast-random-label",
          "maxclass": "comment",
          "patching_rect": [
            404,
            52,
            104,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            404,
            52,
            104,
            16
          ],
          "text": "OUTPUT",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_broadcast_random_label",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "broadcast-random",
          "maxclass": "live.text",
          "patching_rect": [
            404,
            72,
            104,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            404,
            72,
            104,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "MIDIRouter_broadcast_random",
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
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Broadcast Random",
              "parameter_shortname": "BC Random",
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
                "Off",
                "On"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "ALL NOTES",
          "texton": "RANDOM",
          "fontface": 1,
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
          "textoffcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Off emits every pitch in the inclusive range. On chooses one pitch uniformly for each Note On.",
          "hidden": 1
        }
      },
      {
        "box": {
          "id": "broadcast-caption",
          "maxclass": "comment",
          "patching_rect": [
            524,
            76,
            160,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            524,
            76,
            160,
            16
          ],
          "text": "INCLUSIVE RANGE",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "ignoreclick": 1,
          "varname": "MIDIRouter_broadcast_caption",
          "hidden": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "footer",
          "maxclass": "comment",
          "patching_rect": [
            148,
            140,
            560,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            148,
            140,
            560,
            16
          ],
          "text": "Other pitches pass through. Note Off follows the original routing.",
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
          "id": "midi-in",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            260,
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
            315,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "js midi.router.js"
        }
      },
      {
        "box": {
          "id": "midi-out",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            370,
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
          "id": "input-note-message",
          "maxclass": "newobj",
          "patching_rect": [
            210,
            260,
            108,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend input_note"
        }
      },
      {
        "box": {
          "id": "mode-message",
          "maxclass": "newobj",
          "patching_rect": [
            390,
            260,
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
          "id": "unicast-note-message",
          "maxclass": "newobj",
          "patching_rect": [
            570,
            260,
            120,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend unicast_note"
        }
      },
      {
        "box": {
          "id": "multicast-random-message",
          "maxclass": "newobj",
          "patching_rect": [
            770,
            260,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_random"
        }
      },
      {
        "box": {
          "id": "mc1_enable-message",
          "maxclass": "newobj",
          "patching_rect": [
            210,
            330,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_enable 0"
        }
      },
      {
        "box": {
          "id": "mc1_note-message",
          "maxclass": "newobj",
          "patching_rect": [
            210,
            368,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_note 0"
        }
      },
      {
        "box": {
          "id": "mc2_enable-message",
          "maxclass": "newobj",
          "patching_rect": [
            475,
            330,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_enable 1"
        }
      },
      {
        "box": {
          "id": "mc2_note-message",
          "maxclass": "newobj",
          "patching_rect": [
            475,
            368,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_note 1"
        }
      },
      {
        "box": {
          "id": "mc3_enable-message",
          "maxclass": "newobj",
          "patching_rect": [
            740,
            330,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_enable 2"
        }
      },
      {
        "box": {
          "id": "mc3_note-message",
          "maxclass": "newobj",
          "patching_rect": [
            740,
            368,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_note 2"
        }
      },
      {
        "box": {
          "id": "mc4_enable-message",
          "maxclass": "newobj",
          "patching_rect": [
            1005,
            330,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_enable 3"
        }
      },
      {
        "box": {
          "id": "mc4_note-message",
          "maxclass": "newobj",
          "patching_rect": [
            1005,
            368,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_note 3"
        }
      },
      {
        "box": {
          "id": "mc5_enable-message",
          "maxclass": "newobj",
          "patching_rect": [
            210,
            420,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_enable 4"
        }
      },
      {
        "box": {
          "id": "mc5_note-message",
          "maxclass": "newobj",
          "patching_rect": [
            210,
            458,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_note 4"
        }
      },
      {
        "box": {
          "id": "mc6_enable-message",
          "maxclass": "newobj",
          "patching_rect": [
            475,
            420,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_enable 5"
        }
      },
      {
        "box": {
          "id": "mc6_note-message",
          "maxclass": "newobj",
          "patching_rect": [
            475,
            458,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_note 5"
        }
      },
      {
        "box": {
          "id": "mc7_enable-message",
          "maxclass": "newobj",
          "patching_rect": [
            740,
            420,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_enable 6"
        }
      },
      {
        "box": {
          "id": "mc7_note-message",
          "maxclass": "newobj",
          "patching_rect": [
            740,
            458,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_note 6"
        }
      },
      {
        "box": {
          "id": "mc8_enable-message",
          "maxclass": "newobj",
          "patching_rect": [
            1005,
            420,
            156,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_enable 7"
        }
      },
      {
        "box": {
          "id": "mc8_note-message",
          "maxclass": "newobj",
          "patching_rect": [
            1005,
            458,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend multicast_note 7"
        }
      },
      {
        "box": {
          "id": "broadcast-low-message",
          "maxclass": "newobj",
          "patching_rect": [
            210,
            535,
            126,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend broadcast_low"
        }
      },
      {
        "box": {
          "id": "broadcast-high-message",
          "maxclass": "newobj",
          "patching_rect": [
            430,
            535,
            132,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend broadcast_high"
        }
      },
      {
        "box": {
          "id": "broadcast-random-message",
          "maxclass": "newobj",
          "patching_rect": [
            650,
            535,
            144,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend broadcast_random"
        }
      },
      {
        "box": {
          "id": "panic-message",
          "maxclass": "message",
          "patching_rect": [
            20,
            425,
            110,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "panic"
        }
      },
      {
        "box": {
          "id": "mode-select",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            610,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 5,
          "text": "sel 0 1 2 3"
        }
      },
      {
        "box": {
          "id": "view-patcher",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            720,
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
          "id": "view-drop",
          "maxclass": "message",
          "patching_rect": [
            170,
            610,
            1090,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "script hide MIDIRouter_unicast_note_label, script hide MIDIRouter_unicast_note, script hide MIDIRouter_unicast_caption, script hide MIDIRouter_multicast_random_label, script hide MIDIRouter_multicast_random, script hide MIDIRouter_multicast_random_caption, script hide MIDIRouter_multicast_1_label, script hide MIDIRouter_mc1_enable, script hide MIDIRouter_mc1_note, script hide MIDIRouter_multicast_2_label, script hide MIDIRouter_mc2_enable, script hide MIDIRouter_mc2_note, script hide MIDIRouter_multicast_3_label, script hide MIDIRouter_mc3_enable, script hide MIDIRouter_mc3_note, script hide MIDIRouter_multicast_4_label, script hide MIDIRouter_mc4_enable, script hide MIDIRouter_mc4_note, script hide MIDIRouter_multicast_5_label, script hide MIDIRouter_mc5_enable, script hide MIDIRouter_mc5_note, script hide MIDIRouter_multicast_6_label, script hide MIDIRouter_mc6_enable, script hide MIDIRouter_mc6_note, script hide MIDIRouter_multicast_7_label, script hide MIDIRouter_mc7_enable, script hide MIDIRouter_mc7_note, script hide MIDIRouter_multicast_8_label, script hide MIDIRouter_mc8_enable, script hide MIDIRouter_mc8_note, script hide MIDIRouter_broadcast_low_label, script hide MIDIRouter_broadcast_low, script hide MIDIRouter_broadcast_range_mark, script hide MIDIRouter_broadcast_high_label, script hide MIDIRouter_broadcast_high, script hide MIDIRouter_broadcast_random_label, script hide MIDIRouter_broadcast_random, script hide MIDIRouter_broadcast_caption, script show MIDIRouter_drop_title, script show MIDIRouter_drop_caption"
        }
      },
      {
        "box": {
          "id": "view-unicast",
          "maxclass": "message",
          "patching_rect": [
            170,
            638,
            1090,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "script hide MIDIRouter_drop_title, script hide MIDIRouter_drop_caption, script hide MIDIRouter_multicast_random_label, script hide MIDIRouter_multicast_random, script hide MIDIRouter_multicast_random_caption, script hide MIDIRouter_multicast_1_label, script hide MIDIRouter_mc1_enable, script hide MIDIRouter_mc1_note, script hide MIDIRouter_multicast_2_label, script hide MIDIRouter_mc2_enable, script hide MIDIRouter_mc2_note, script hide MIDIRouter_multicast_3_label, script hide MIDIRouter_mc3_enable, script hide MIDIRouter_mc3_note, script hide MIDIRouter_multicast_4_label, script hide MIDIRouter_mc4_enable, script hide MIDIRouter_mc4_note, script hide MIDIRouter_multicast_5_label, script hide MIDIRouter_mc5_enable, script hide MIDIRouter_mc5_note, script hide MIDIRouter_multicast_6_label, script hide MIDIRouter_mc6_enable, script hide MIDIRouter_mc6_note, script hide MIDIRouter_multicast_7_label, script hide MIDIRouter_mc7_enable, script hide MIDIRouter_mc7_note, script hide MIDIRouter_multicast_8_label, script hide MIDIRouter_mc8_enable, script hide MIDIRouter_mc8_note, script hide MIDIRouter_broadcast_low_label, script hide MIDIRouter_broadcast_low, script hide MIDIRouter_broadcast_range_mark, script hide MIDIRouter_broadcast_high_label, script hide MIDIRouter_broadcast_high, script hide MIDIRouter_broadcast_random_label, script hide MIDIRouter_broadcast_random, script hide MIDIRouter_broadcast_caption, script show MIDIRouter_unicast_note_label, script show MIDIRouter_unicast_note, script show MIDIRouter_unicast_caption"
        }
      },
      {
        "box": {
          "id": "view-multicast",
          "maxclass": "message",
          "patching_rect": [
            170,
            666,
            1090,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "script hide MIDIRouter_drop_title, script hide MIDIRouter_drop_caption, script hide MIDIRouter_unicast_note_label, script hide MIDIRouter_unicast_note, script hide MIDIRouter_unicast_caption, script hide MIDIRouter_broadcast_low_label, script hide MIDIRouter_broadcast_low, script hide MIDIRouter_broadcast_range_mark, script hide MIDIRouter_broadcast_high_label, script hide MIDIRouter_broadcast_high, script hide MIDIRouter_broadcast_random_label, script hide MIDIRouter_broadcast_random, script hide MIDIRouter_broadcast_caption, script show MIDIRouter_multicast_random_label, script show MIDIRouter_multicast_random, script show MIDIRouter_multicast_random_caption, script show MIDIRouter_multicast_1_label, script show MIDIRouter_mc1_enable, script show MIDIRouter_mc1_note, script show MIDIRouter_multicast_2_label, script show MIDIRouter_mc2_enable, script show MIDIRouter_mc2_note, script show MIDIRouter_multicast_3_label, script show MIDIRouter_mc3_enable, script show MIDIRouter_mc3_note, script show MIDIRouter_multicast_4_label, script show MIDIRouter_mc4_enable, script show MIDIRouter_mc4_note, script show MIDIRouter_multicast_5_label, script show MIDIRouter_mc5_enable, script show MIDIRouter_mc5_note, script show MIDIRouter_multicast_6_label, script show MIDIRouter_mc6_enable, script show MIDIRouter_mc6_note, script show MIDIRouter_multicast_7_label, script show MIDIRouter_mc7_enable, script show MIDIRouter_mc7_note, script show MIDIRouter_multicast_8_label, script show MIDIRouter_mc8_enable, script show MIDIRouter_mc8_note"
        }
      },
      {
        "box": {
          "id": "view-broadcast",
          "maxclass": "message",
          "patching_rect": [
            170,
            694,
            1090,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "script hide MIDIRouter_drop_title, script hide MIDIRouter_drop_caption, script hide MIDIRouter_unicast_note_label, script hide MIDIRouter_unicast_note, script hide MIDIRouter_unicast_caption, script hide MIDIRouter_multicast_random_label, script hide MIDIRouter_multicast_random, script hide MIDIRouter_multicast_random_caption, script hide MIDIRouter_multicast_1_label, script hide MIDIRouter_mc1_enable, script hide MIDIRouter_mc1_note, script hide MIDIRouter_multicast_2_label, script hide MIDIRouter_mc2_enable, script hide MIDIRouter_mc2_note, script hide MIDIRouter_multicast_3_label, script hide MIDIRouter_mc3_enable, script hide MIDIRouter_mc3_note, script hide MIDIRouter_multicast_4_label, script hide MIDIRouter_mc4_enable, script hide MIDIRouter_mc4_note, script hide MIDIRouter_multicast_5_label, script hide MIDIRouter_mc5_enable, script hide MIDIRouter_mc5_note, script hide MIDIRouter_multicast_6_label, script hide MIDIRouter_mc6_enable, script hide MIDIRouter_mc6_note, script hide MIDIRouter_multicast_7_label, script hide MIDIRouter_mc7_enable, script hide MIDIRouter_mc7_note, script hide MIDIRouter_multicast_8_label, script hide MIDIRouter_mc8_enable, script hide MIDIRouter_mc8_note, script show MIDIRouter_broadcast_low_label, script show MIDIRouter_broadcast_low, script show MIDIRouter_broadcast_range_mark, script show MIDIRouter_broadcast_high_label, script show MIDIRouter_broadcast_high, script show MIDIRouter_broadcast_random_label, script show MIDIRouter_broadcast_random, script show MIDIRouter_broadcast_caption"
        }
      },
      {
        "box": {
          "id": "device-ready",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            805,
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
            845,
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
            885,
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
            805,
            110,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "panic"
        }
      },
      {
        "box": {
          "id": "recall-values",
          "maxclass": "message",
          "patching_rect": [
            350,
            805,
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
          "id": "device-path",
          "maxclass": "newobj",
          "patching_rect": [
            560,
            805,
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
            560,
            845,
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
            560,
            885,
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
            790,
            805,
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
            790,
            845,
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
            1010,
            805,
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
            1010,
            845,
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
            1010,
            885,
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
            "input-note",
            0
          ],
          "destination": [
            "input-note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "input-note-message",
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
            "mode",
            0
          ],
          "destination": [
            "mode-message",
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
            "engine",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "unicast-note",
            0
          ],
          "destination": [
            "unicast-note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "unicast-note-message",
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
            "multicast-random",
            0
          ],
          "destination": [
            "multicast-random-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "multicast-random-message",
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
            "mc1_enable",
            0
          ],
          "destination": [
            "mc1_enable-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc1_enable-message",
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
            "mc1_note",
            0
          ],
          "destination": [
            "mc1_note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc1_note-message",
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
            "mc2_enable",
            0
          ],
          "destination": [
            "mc2_enable-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc2_enable-message",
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
            "mc2_note",
            0
          ],
          "destination": [
            "mc2_note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc2_note-message",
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
            "mc3_enable",
            0
          ],
          "destination": [
            "mc3_enable-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc3_enable-message",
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
            "mc3_note",
            0
          ],
          "destination": [
            "mc3_note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc3_note-message",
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
            "mc4_enable",
            0
          ],
          "destination": [
            "mc4_enable-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc4_enable-message",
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
            "mc4_note",
            0
          ],
          "destination": [
            "mc4_note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc4_note-message",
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
            "mc5_enable",
            0
          ],
          "destination": [
            "mc5_enable-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc5_enable-message",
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
            "mc5_note",
            0
          ],
          "destination": [
            "mc5_note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc5_note-message",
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
            "mc6_enable",
            0
          ],
          "destination": [
            "mc6_enable-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc6_enable-message",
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
            "mc6_note",
            0
          ],
          "destination": [
            "mc6_note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc6_note-message",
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
            "mc7_enable",
            0
          ],
          "destination": [
            "mc7_enable-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc7_enable-message",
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
            "mc7_note",
            0
          ],
          "destination": [
            "mc7_note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc7_note-message",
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
            "mc8_enable",
            0
          ],
          "destination": [
            "mc8_enable-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc8_enable-message",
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
            "mc8_note",
            0
          ],
          "destination": [
            "mc8_note-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mc8_note-message",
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
            "broadcast-low",
            0
          ],
          "destination": [
            "broadcast-low-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "broadcast-low-message",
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
            "broadcast-high",
            0
          ],
          "destination": [
            "broadcast-high-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "broadcast-high-message",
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
            "broadcast-random",
            0
          ],
          "destination": [
            "broadcast-random-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "broadcast-random-message",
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
            "panic-button",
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
            "mode",
            0
          ],
          "destination": [
            "mode-select",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "mode-select",
            0
          ],
          "destination": [
            "view-drop",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "view-drop",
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
            "mode-select",
            1
          ],
          "destination": [
            "view-unicast",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "view-unicast",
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
            "mode-select",
            2
          ],
          "destination": [
            "view-multicast",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "view-multicast",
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
            "mode-select",
            3
          ],
          "destination": [
            "view-broadcast",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "view-broadcast",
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
            "input-note",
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
            "unicast-note",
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
            "multicast-random",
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
            "mc1_enable",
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
            "mc1_note",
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
            "mc2_enable",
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
            "mc2_note",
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
            "mc3_enable",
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
            "mc3_note",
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
            "mc4_enable",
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
            "mc4_note",
            0
          ],
          "order": 11
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mc5_enable",
            0
          ],
          "order": 12
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mc5_note",
            0
          ],
          "order": 13
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mc6_enable",
            0
          ],
          "order": 14
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mc6_note",
            0
          ],
          "order": 15
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mc7_enable",
            0
          ],
          "order": 16
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mc7_note",
            0
          ],
          "order": 17
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mc8_enable",
            0
          ],
          "order": 18
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "mc8_note",
            0
          ],
          "order": 19
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "broadcast-low",
            0
          ],
          "order": 20
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "broadcast-high",
            0
          ],
          "order": 21
        }
      },
      {
        "patchline": {
          "source": [
            "recall-values",
            0
          ],
          "destination": [
            "broadcast-random",
            0
          ],
          "order": 22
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
      "input-note": [
        "Input Note",
        "Input",
        0
      ],
      "mode": [
        "Mode",
        "Mode",
        0
      ],
      "unicast-note": [
        "Unicast Note",
        "Uni Note",
        0
      ],
      "multicast-random": [
        "Multicast Random",
        "MC Random",
        0
      ],
      "mc1_enable": [
        "Multicast 1 Enable",
        "MC1 On",
        0
      ],
      "mc1_note": [
        "Multicast 1 Note",
        "MC1 Note",
        0
      ],
      "mc2_enable": [
        "Multicast 2 Enable",
        "MC2 On",
        0
      ],
      "mc2_note": [
        "Multicast 2 Note",
        "MC2 Note",
        0
      ],
      "mc3_enable": [
        "Multicast 3 Enable",
        "MC3 On",
        0
      ],
      "mc3_note": [
        "Multicast 3 Note",
        "MC3 Note",
        0
      ],
      "mc4_enable": [
        "Multicast 4 Enable",
        "MC4 On",
        0
      ],
      "mc4_note": [
        "Multicast 4 Note",
        "MC4 Note",
        0
      ],
      "mc5_enable": [
        "Multicast 5 Enable",
        "MC5 On",
        0
      ],
      "mc5_note": [
        "Multicast 5 Note",
        "MC5 Note",
        0
      ],
      "mc6_enable": [
        "Multicast 6 Enable",
        "MC6 On",
        0
      ],
      "mc6_note": [
        "Multicast 6 Note",
        "MC6 Note",
        0
      ],
      "mc7_enable": [
        "Multicast 7 Enable",
        "MC7 On",
        0
      ],
      "mc7_note": [
        "Multicast 7 Note",
        "MC7 Note",
        0
      ],
      "mc8_enable": [
        "Multicast 8 Enable",
        "MC8 On",
        0
      ],
      "mc8_note": [
        "Multicast 8 Note",
        "MC8 Note",
        0
      ],
      "broadcast-low": [
        "Broadcast Low",
        "BC Low",
        0
      ],
      "broadcast-high": [
        "Broadcast High",
        "BC High",
        0
      ],
      "broadcast-random": [
        "Broadcast Random",
        "BC Random",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Routing",
          "parameters": [
            "input-note",
            "mode",
            "unicast-note",
            "multicast-random",
            "broadcast-low",
            "broadcast-high",
            "broadcast-random",
            "-"
          ]
        },
        "1": {
          "index": 1,
          "name": "Multicast 1-4",
          "parameters": [
            "mc1_enable",
            "mc1_note",
            "mc2_enable",
            "mc2_note",
            "mc3_enable",
            "mc3_note",
            "mc4_enable",
            "mc4_note"
          ]
        },
        "2": {
          "index": 2,
          "name": "Multicast 5-8",
          "parameters": [
            "mc5_enable",
            "mc5_note",
            "mc6_enable",
            "mc6_note",
            "mc7_enable",
            "mc7_note",
            "mc8_enable",
            "mc8_note"
          ]
        }
      },
      "inherited_shortname": 1
    },
    "dependency_cache": [
      {
        "name": "midi.router.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      }
    ],
    "autosave": 0,
    "project": {
      "name": "MIDI Router",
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
