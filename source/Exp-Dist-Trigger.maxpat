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
      1120,
      860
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
    "devicewidth": 560,
    "description": "Independent exponential waiting times; lambda = expected events / unit time",
    "digest": "Poisson MIDI generator for a following instrument",
    "tags": "MIDI exponential Poisson trigger generator",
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
            560,
            169
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            560,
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
            172,
            24
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            12,
            172,
            24
          ],
          "text": "EXP DIST TRIGGER",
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
            192,
            16,
            172,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            192,
            16,
            172,
            16
          ],
          "text": "POISSON MIDI GENERATOR",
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
          "id": "header-rule",
          "maxclass": "panel",
          "patching_rect": [
            12,
            44,
            536,
            1
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            44,
            536,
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
          "id": "run",
          "maxclass": "live.text",
          "patching_rect": [
            380,
            12,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            380,
            12,
            80,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "mode": 1,
          "outputmode": 1,
          "text": "RUN OFF",
          "texton": "RUN ON",
          "parameter_enable": 1,
          "parameter_mappable": 0,
          "varname": "ExpDist_run",
          "active": 1,
          "appearance": 0,
          "fontsize": 10,
          "fontface": 1,
          "fontname": "Arial",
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
          "textoncolor": [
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
          "annotation": "Click to start/stop independently of Live playback. RUN ON stays cyan until stopped. First event follows an exponential wait. Live stop turns RUN off.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Run",
              "parameter_shortname": "Run",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 2,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ],
              "parameter_invisible": 2
            }
          }
        }
      },
      {
        "box": {
          "id": "panic-button",
          "maxclass": "live.text",
          "patching_rect": [
            468,
            12,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            468,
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
          "varname": "ExpDist_panic-button",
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
          "annotation": "Stop generation and release this generator's held note. Input MIDI remains independent."
        }
      },
      {
        "box": {
          "id": "unit_time-label",
          "maxclass": "comment",
          "patching_rect": [
            12,
            52,
            100,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            52,
            100,
            16
          ],
          "text": "UNIT TIME",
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
          "id": "unit_time",
          "maxclass": "live.numbox",
          "patching_rect": [
            12,
            72,
            100,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            12,
            72,
            100,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "ExpDist_unit_time",
          "appearance": 0,
          "fontsize": 11,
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
          "annotation": "Reference duration in seconds, not a repeating window. Changing T redraws the next wait.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Unit Time",
              "parameter_shortname": "Unit Time",
              "parameter_mmin": 0.1,
              "parameter_mmax": 120,
              "parameter_initial": [
                10
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 0,
              "parameter_unitstyle": 9,
              "parameter_defer": 1,
              "parameter_units": "%.2f s"
            }
          }
        }
      },
      {
        "box": {
          "id": "unit_time-caption",
          "maxclass": "comment",
          "patching_rect": [
            12,
            100,
            100,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            100,
            100,
            16
          ],
          "text": "REFERENCE TIME",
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
          "id": "unit_time-message",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            240,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend unit_time"
        }
      },
      {
        "box": {
          "id": "unit_time-recall",
          "maxclass": "message",
          "patching_rect": [
            20,
            200,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "outputvalue"
        }
      },
      {
        "box": {
          "id": "events-label",
          "maxclass": "comment",
          "patching_rect": [
            120,
            52,
            100,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            120,
            52,
            100,
            16
          ],
          "text": "EVENTS / UNIT",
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
          "id": "events",
          "maxclass": "live.numbox",
          "patching_rect": [
            120,
            72,
            100,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            120,
            72,
            100,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "ExpDist_events",
          "appearance": 0,
          "fontsize": 11,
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
          "annotation": "Expected events per unit time, fractional values allowed. Actual counts fluctuate; lambda=N/T. Changing N redraws the next wait.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Events Per Unit",
              "parameter_shortname": "Events",
              "parameter_mmin": 0.1,
              "parameter_mmax": 128,
              "parameter_initial": [
                10
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 0,
              "parameter_unitstyle": 9,
              "parameter_defer": 1,
              "parameter_units": "%.2f"
            }
          }
        }
      },
      {
        "box": {
          "id": "events-caption",
          "maxclass": "comment",
          "patching_rect": [
            120,
            100,
            100,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            120,
            100,
            100,
            16
          ],
          "text": "EXPECTED COUNT",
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
          "id": "events-message",
          "maxclass": "newobj",
          "patching_rect": [
            215,
            240,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend events"
        }
      },
      {
        "box": {
          "id": "events-recall",
          "maxclass": "message",
          "patching_rect": [
            215,
            200,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "outputvalue"
        }
      },
      {
        "box": {
          "id": "pitch-label",
          "maxclass": "comment",
          "patching_rect": [
            236,
            52,
            92,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            236,
            52,
            92,
            16
          ],
          "text": "PITCH",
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
          "id": "pitch",
          "maxclass": "live.numbox",
          "patching_rect": [
            236,
            72,
            92,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            236,
            72,
            92,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "ExpDist_pitch",
          "appearance": 0,
          "fontsize": 11,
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
          "annotation": "Pitch of generated notes. C3 is MIDI 60 in Live. Applied at the next event; any old pitch is released first.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Pitch",
              "parameter_shortname": "Pitch",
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
          }
        }
      },
      {
        "box": {
          "id": "pitch-caption",
          "maxclass": "comment",
          "patching_rect": [
            236,
            100,
            92,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            236,
            100,
            92,
            16
          ],
          "text": "CHANNEL 1",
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
          "id": "pitch-message",
          "maxclass": "newobj",
          "patching_rect": [
            410,
            240,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend pitch"
        }
      },
      {
        "box": {
          "id": "pitch-recall",
          "maxclass": "message",
          "patching_rect": [
            410,
            200,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "outputvalue"
        }
      },
      {
        "box": {
          "id": "velocity-label",
          "maxclass": "comment",
          "patching_rect": [
            336,
            52,
            96,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            336,
            52,
            96,
            16
          ],
          "text": "VELOCITY",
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
          "id": "velocity",
          "maxclass": "live.numbox",
          "patching_rect": [
            336,
            72,
            96,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            336,
            72,
            96,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "ExpDist_velocity",
          "appearance": 0,
          "fontsize": 11,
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
          "annotation": "Velocity 1-127 of each generated Note On. Applied at the next event.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Velocity",
              "parameter_shortname": "Velocity",
              "parameter_mmin": 1,
              "parameter_mmax": 127,
              "parameter_initial": [
                100
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 1,
              "parameter_unitstyle": 0,
              "parameter_defer": 1
            }
          }
        }
      },
      {
        "box": {
          "id": "velocity-caption",
          "maxclass": "comment",
          "patching_rect": [
            336,
            100,
            96,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            336,
            100,
            96,
            16
          ],
          "text": "NOTE ON",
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
          "id": "velocity-message",
          "maxclass": "newobj",
          "patching_rect": [
            605,
            240,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend velocity"
        }
      },
      {
        "box": {
          "id": "velocity-recall",
          "maxclass": "message",
          "patching_rect": [
            605,
            200,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "outputvalue"
        }
      },
      {
        "box": {
          "id": "length-label",
          "maxclass": "comment",
          "patching_rect": [
            440,
            52,
            108,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            440,
            52,
            108,
            16
          ],
          "text": "LENGTH",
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
          "id": "length",
          "maxclass": "live.numbox",
          "patching_rect": [
            440,
            72,
            108,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            440,
            72,
            108,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "ExpDist_length",
          "appearance": 0,
          "fontsize": 11,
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
          "annotation": "Maximum note gate in ms. An earlier next event sends Note Off before retriggering. Release/reverb tails belong to the following instrument.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Note Length",
              "parameter_shortname": "Length",
              "parameter_mmin": 1,
              "parameter_mmax": 10000,
              "parameter_initial": [
                250
              ],
              "parameter_initial_enable": 1,
              "parameter_type": 0,
              "parameter_unitstyle": 9,
              "parameter_defer": 1,
              "parameter_units": "%.1f ms"
            }
          }
        }
      },
      {
        "box": {
          "id": "length-caption",
          "maxclass": "comment",
          "patching_rect": [
            440,
            100,
            108,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            440,
            100,
            108,
            16
          ],
          "text": "MAXIMUM GATE",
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
          "id": "length-message",
          "maxclass": "newobj",
          "patching_rect": [
            800,
            240,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend length"
        }
      },
      {
        "box": {
          "id": "length-recall",
          "maxclass": "message",
          "patching_rect": [
            800,
            200,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "outputvalue"
        }
      },
      {
        "box": {
          "id": "footer-rule",
          "maxclass": "panel",
          "patching_rect": [
            12,
            124,
            536,
            1
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            124,
            536,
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
          "id": "rate-label",
          "maxclass": "comment",
          "patching_rect": [
            12,
            136,
            44,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            136,
            44,
            16
          ],
          "text": "RATE",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "rate-readout",
          "maxclass": "comment",
          "patching_rect": [
            56,
            134,
            72,
            20
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            56,
            134,
            72,
            20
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
          "textjustification": 2
        }
      },
      {
        "box": {
          "id": "rate-unit",
          "maxclass": "comment",
          "patching_rect": [
            128,
            136,
            80,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            128,
            136,
            80,
            16
          ],
          "text": "events / s",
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
          "id": "mean-label",
          "maxclass": "comment",
          "patching_rect": [
            236,
            136,
            76,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            236,
            136,
            76,
            16
          ],
          "text": "MEAN WAIT",
          "fontsize": 10,
          "fontname": "Arial",
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "mean-readout",
          "maxclass": "comment",
          "patching_rect": [
            312,
            134,
            72,
            20
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            312,
            134,
            72,
            20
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
          "textjustification": 2
        }
      },
      {
        "box": {
          "id": "mean-unit",
          "maxclass": "comment",
          "patching_rect": [
            384,
            136,
            20,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            384,
            136,
            20,
            16
          ],
          "text": "s",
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
          "id": "midi-in",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            300,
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
            355,
            132,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "js exp.dist.trigger.js"
        }
      },
      {
        "box": {
          "id": "midi-out",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            415,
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
          "id": "run-message",
          "maxclass": "newobj",
          "patching_rect": [
            240,
            300,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend run"
        }
      },
      {
        "box": {
          "id": "panic-message",
          "maxclass": "message",
          "patching_rect": [
            410,
            300,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "panic"
        }
      },
      {
        "box": {
          "id": "status-route",
          "maxclass": "newobj",
          "patching_rect": [
            250,
            415,
            120,
            22
          ],
          "numinlets": 1,
          "numoutlets": 4,
          "text": "route run rate event"
        }
      },
      {
        "box": {
          "id": "run-set",
          "maxclass": "newobj",
          "patching_rect": [
            250,
            455,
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
          "id": "rate-format",
          "maxclass": "newobj",
          "patching_rect": [
            410,
            455,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "sprintf %.4g"
        }
      },
      {
        "box": {
          "id": "rate-set",
          "maxclass": "newobj",
          "patching_rect": [
            410,
            495,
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
          "id": "mean-calc",
          "maxclass": "newobj",
          "patching_rect": [
            580,
            455,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "expr 1. / $f1"
        }
      },
      {
        "box": {
          "id": "mean-format",
          "maxclass": "newobj",
          "patching_rect": [
            580,
            495,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "sprintf %.4g"
        }
      },
      {
        "box": {
          "id": "mean-set",
          "maxclass": "newobj",
          "patching_rect": [
            580,
            535,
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
          "id": "device-ready",
          "maxclass": "newobj",
          "patching_rect": [
            780,
            300,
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
            780,
            340,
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
            780,
            380,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 8,
          "text": "t b b b b b b b b"
        }
      },
      {
        "box": {
          "id": "reset-message",
          "maxclass": "message",
          "patching_rect": [
            20,
            565,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "reset"
        }
      },
      {
        "box": {
          "id": "device-path",
          "maxclass": "newobj",
          "patching_rect": [
            780,
            440,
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
            780,
            480,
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
            780,
            520,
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
            970,
            340,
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
            970,
            380,
            90,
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
            780,
            590,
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
            780,
            630,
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
            780,
            670,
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
            "unit_time",
            0
          ],
          "destination": [
            "unit_time-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "unit_time-message",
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
            6
          ],
          "destination": [
            "unit_time-recall",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "unit_time-recall",
            0
          ],
          "destination": [
            "unit_time",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "events",
            0
          ],
          "destination": [
            "events-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "events-message",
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
            5
          ],
          "destination": [
            "events-recall",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "events-recall",
            0
          ],
          "destination": [
            "events",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pitch",
            0
          ],
          "destination": [
            "pitch-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pitch-message",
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
            4
          ],
          "destination": [
            "pitch-recall",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pitch-recall",
            0
          ],
          "destination": [
            "pitch",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "velocity",
            0
          ],
          "destination": [
            "velocity-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "velocity-message",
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
            3
          ],
          "destination": [
            "velocity-recall",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "velocity-recall",
            0
          ],
          "destination": [
            "velocity",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "length",
            0
          ],
          "destination": [
            "length-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "length-message",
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
            "length-recall",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "length-recall",
            0
          ],
          "destination": [
            "length",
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
            "run",
            0
          ],
          "destination": [
            "run-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "run-message",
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
            "engine",
            1
          ],
          "destination": [
            "status-route",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "status-route",
            0
          ],
          "destination": [
            "run-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "run-set",
            0
          ],
          "destination": [
            "run",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "status-route",
            1
          ],
          "destination": [
            "rate-format",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "rate-format",
            0
          ],
          "destination": [
            "rate-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rate-set",
            0
          ],
          "destination": [
            "rate-readout",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "status-route",
            1
          ],
          "destination": [
            "mean-calc",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "mean-calc",
            0
          ],
          "destination": [
            "mean-format",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mean-format",
            0
          ],
          "destination": [
            "mean-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mean-set",
            0
          ],
          "destination": [
            "mean-readout",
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
            7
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
      "unit_time": [
        "Unit Time",
        "Unit Time",
        0
      ],
      "events": [
        "Events Per Unit",
        "Events",
        0
      ],
      "pitch": [
        "Pitch",
        "Pitch",
        0
      ],
      "velocity": [
        "Velocity",
        "Velocity",
        0
      ],
      "length": [
        "Note Length",
        "Length",
        0
      ],
      "run": [
        "Run",
        "Run",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Exp Dist Trigger",
          "parameters": [
            "unit_time",
            "events",
            "pitch",
            "velocity",
            "length",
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
        "name": "exp.dist.trigger.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      }
    ],
    "autosave": 0,
    "project": {
      "name": "Exp Dist Trigger",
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
