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
      80.0,
      80.0,
      1040.0,
      640.0
    ],
    "bglocked": 0,
    "openinpresentation": 1,
    "default_fontsize": 12.0,
    "default_fontface": 0,
    "default_fontname": "Arial",
    "gridonopen": 1,
    "gridsize": [
      15.0,
      15.0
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
    "devicewidth": 416.0,
    "description": "Probability, repeated attacks and velocity variation for incoming MIDI notes",
    "digest": "Shape MIDI before an instrument",
    "tags": "MIDI probability repeat velocity utility",
    "bgcolor": [
      0.055,
      0.066,
      0.075,
      1.0
    ],
    "boxes": [
      {
        "box": {
          "id": "midi-in",
          "maxclass": "newobj",
          "patching_rect": [
            30.0,
            35.0,
            50.0,
            22.0
          ],
          "text": "midiin",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ]
        }
      },
      {
        "box": {
          "id": "engine",
          "maxclass": "newobj",
          "patching_rect": [
            30.0,
            260.0,
            145.0,
            22.0
          ],
          "text": "js midi.chance.js",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ]
        }
      },
      {
        "box": {
          "id": "midi-out",
          "maxclass": "newobj",
          "patching_rect": [
            30.0,
            330.0,
            55.0,
            22.0
          ],
          "text": "midiout",
          "numinlets": 1,
          "numoutlets": 0
        }
      },
      {
        "box": {
          "id": "device-ready",
          "maxclass": "newobj",
          "patching_rect": [
            770.0,
            35.0,
            95.0,
            22.0
          ],
          "text": "live.thisdevice",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "bang",
            "int",
            "int"
          ]
        }
      },
      {
        "box": {
          "id": "ready-defer",
          "maxclass": "newobj",
          "patching_rect": [
            770.0,
            75.0,
            60.0,
            22.0
          ],
          "text": "deferlow",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "bang"
          ]
        }
      },
      {
        "box": {
          "id": "init-order",
          "maxclass": "newobj",
          "patching_rect": [
            770.0,
            115.0,
            110.0,
            22.0
          ],
          "text": "t b b b b b b b",
          "numinlets": 1,
          "numoutlets": 7,
          "outlettype": [
            "bang",
            "bang",
            "bang",
            "bang",
            "bang",
            "bang",
            "bang"
          ]
        }
      },
      {
        "box": {
          "id": "active-message",
          "maxclass": "newobj",
          "patching_rect": [
            790.0,
            420.0,
            100.0,
            22.0
          ],
          "text": "prepend active",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "panic-message",
          "maxclass": "message",
          "patching_rect": [
            225.0,
            270.0,
            45.0,
            22.0
          ],
          "text": "panic",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "device-path",
          "maxclass": "newobj",
          "patching_rect": [
            770.0,
            205.0,
            150.0,
            22.0
          ],
          "text": "live.path this_device",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ]
        }
      },
      {
        "box": {
          "id": "active-observer",
          "maxclass": "newobj",
          "patching_rect": [
            770.0,
            250.0,
            150.0,
            22.0
          ],
          "text": "live.observer is_active",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ]
        }
      },
      {
        "box": {
          "id": "song-path",
          "maxclass": "newobj",
          "patching_rect": [
            770.0,
            305.0,
            135.0,
            22.0
          ],
          "text": "live.path live_set",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ]
        }
      },
      {
        "box": {
          "id": "transport-observer",
          "maxclass": "newobj",
          "patching_rect": [
            770.0,
            350.0,
            155.0,
            22.0
          ],
          "text": "live.observer is_playing",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ]
        }
      },
      {
        "box": {
          "id": "transport-message",
          "maxclass": "newobj",
          "patching_rect": [
            900.0,
            420.0,
            125.0,
            22.0
          ],
          "text": "prepend transport",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "title",
          "maxclass": "comment",
          "patching_rect": [
            16.0,
            520.0,
            150.0,
            22.0
          ],
          "text": "MIDI CHANCE",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            12,
            136,
            24
          ],
          "fontsize": 16,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 0,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "chance",
          "maxclass": "live.dial",
          "patching_rect": [
            225.0,
            55.0,
            48.0,
            55.0
          ],
          "presentation": 1,
          "presentation_rect": [
            30,
            76,
            56,
            56
          ],
          "parameter_enable": 1,
          "varname": "Chance",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "appearance": 3,
          "shownumber": 0,
          "showname": 0,
          "valuepopup": 0,
          "annotation": "Probability that each incoming note starts an attack burst. 0% rejects new notes; 100% accepts them.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                100
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Chance",
              "parameter_shortname": "Chance",
              "parameter_mmin": 0.0,
              "parameter_mmax": 100.0,
              "parameter_type": 1,
              "parameter_unitstyle": 5
            }
          },
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1.0
          ]
        }
      },
      {
        "box": {
          "id": "chance-message",
          "maxclass": "newobj",
          "patching_rect": [
            225.0,
            145.0,
            125.0,
            22.0
          ],
          "text": "prepend chance",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "chance-integer",
          "maxclass": "newobj",
          "patching_rect": [
            225.0,
            190.0,
            40.0,
            22.0
          ],
          "text": "int",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ]
        }
      },
      {
        "box": {
          "id": "chance-readout-set",
          "maxclass": "newobj",
          "patching_rect": [
            225.0,
            230.0,
            90.0,
            22.0
          ],
          "text": "prepend set",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "chance-label",
          "maxclass": "comment",
          "patching_rect": [
            18.0,
            520.0,
            76.0,
            16.0
          ],
          "text": "CHANCE",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            52,
            92,
            16
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "chance-readout",
          "maxclass": "comment",
          "patching_rect": [
            24.0,
            520.0,
            38.0,
            18.0
          ],
          "text": "100",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            22,
            136,
            36,
            20
          ],
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "chance-unit",
          "maxclass": "comment",
          "patching_rect": [
            62.0,
            520.0,
            30.0,
            18.0
          ],
          "text": "%",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            58,
            136,
            36,
            20
          ],
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "repeats",
          "maxclass": "live.dial",
          "patching_rect": [
            355.0,
            55.0,
            48.0,
            55.0
          ],
          "presentation": 1,
          "presentation_rect": [
            130,
            76,
            56,
            56
          ],
          "parameter_enable": 1,
          "varname": "Repeats",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "appearance": 3,
          "shownumber": 0,
          "showname": 0,
          "valuepopup": 0,
          "annotation": "Total attacks for an accepted note, including the first. Retriggers continue only while that input note is held.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Repeats",
              "parameter_shortname": "Repeats",
              "parameter_mmin": 1.0,
              "parameter_mmax": 8.0,
              "parameter_type": 1,
              "parameter_unitstyle": 0
            }
          },
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1.0
          ]
        }
      },
      {
        "box": {
          "id": "repeats-message",
          "maxclass": "newobj",
          "patching_rect": [
            355.0,
            145.0,
            125.0,
            22.0
          ],
          "text": "prepend repeats",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "repeats-integer",
          "maxclass": "newobj",
          "patching_rect": [
            355.0,
            190.0,
            40.0,
            22.0
          ],
          "text": "int",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ]
        }
      },
      {
        "box": {
          "id": "repeats-readout-set",
          "maxclass": "newobj",
          "patching_rect": [
            355.0,
            230.0,
            90.0,
            22.0
          ],
          "text": "prepend set",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "repeats-label",
          "maxclass": "comment",
          "patching_rect": [
            107.0,
            520.0,
            76.0,
            16.0
          ],
          "text": "REPEATS",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            112,
            52,
            92,
            16
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "repeats-readout",
          "maxclass": "comment",
          "patching_rect": [
            113.0,
            520.0,
            38.0,
            18.0
          ],
          "text": "1",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            122,
            136,
            36,
            20
          ],
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "repeats-unit",
          "maxclass": "comment",
          "patching_rect": [
            151.0,
            520.0,
            30.0,
            18.0
          ],
          "text": "×",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            158,
            136,
            36,
            20
          ],
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "interval",
          "maxclass": "live.dial",
          "patching_rect": [
            485.0,
            55.0,
            48.0,
            55.0
          ],
          "presentation": 1,
          "presentation_rect": [
            230,
            76,
            56,
            56
          ],
          "parameter_enable": 1,
          "varname": "Interval",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "appearance": 3,
          "shownumber": 0,
          "showname": 0,
          "valuepopup": 0,
          "annotation": "Time between repeated attacks, in milliseconds. Free timing; not synchronized to Live tempo.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                100
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Interval",
              "parameter_shortname": "Interval",
              "parameter_mmin": 10.0,
              "parameter_mmax": 500.0,
              "parameter_type": 0,
              "parameter_unitstyle": 2,
              "parameter_steps": 491
            }
          },
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1.0
          ]
        }
      },
      {
        "box": {
          "id": "interval-message",
          "maxclass": "newobj",
          "patching_rect": [
            485.0,
            145.0,
            125.0,
            22.0
          ],
          "text": "prepend interval",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "interval-integer",
          "maxclass": "newobj",
          "patching_rect": [
            485.0,
            190.0,
            40.0,
            22.0
          ],
          "text": "int",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ]
        }
      },
      {
        "box": {
          "id": "interval-readout-set",
          "maxclass": "newobj",
          "patching_rect": [
            485.0,
            230.0,
            90.0,
            22.0
          ],
          "text": "prepend set",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "interval-label",
          "maxclass": "comment",
          "patching_rect": [
            196.0,
            520.0,
            76.0,
            16.0
          ],
          "text": "INTERVAL",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            212,
            52,
            92,
            16
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "interval-readout",
          "maxclass": "comment",
          "patching_rect": [
            202.0,
            520.0,
            38.0,
            18.0
          ],
          "text": "100",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            224,
            136,
            36,
            20
          ],
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "interval-unit",
          "maxclass": "comment",
          "patching_rect": [
            240.0,
            520.0,
            30.0,
            18.0
          ],
          "text": "ms",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            260,
            136,
            36,
            20
          ],
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "velocity",
          "maxclass": "live.dial",
          "patching_rect": [
            615.0,
            55.0,
            48.0,
            55.0
          ],
          "presentation": 1,
          "presentation_rect": [
            330,
            76,
            56,
            56
          ],
          "parameter_enable": 1,
          "varname": "VelocityRandom",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "appearance": 3,
          "shownumber": 0,
          "showname": 0,
          "valuepopup": 0,
          "annotation": "Velocity variation around each input note. 0% preserves velocity; 100% allows the full 1-127 range.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Velocity Random",
              "parameter_shortname": "Vel Rand",
              "parameter_mmin": 0.0,
              "parameter_mmax": 100.0,
              "parameter_type": 1,
              "parameter_unitstyle": 5
            }
          },
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1.0
          ]
        }
      },
      {
        "box": {
          "id": "velocity-message",
          "maxclass": "newobj",
          "patching_rect": [
            615.0,
            145.0,
            125.0,
            22.0
          ],
          "text": "prepend velocity",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "velocity-integer",
          "maxclass": "newobj",
          "patching_rect": [
            615.0,
            190.0,
            40.0,
            22.0
          ],
          "text": "int",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ]
        }
      },
      {
        "box": {
          "id": "velocity-readout-set",
          "maxclass": "newobj",
          "patching_rect": [
            615.0,
            230.0,
            90.0,
            22.0
          ],
          "text": "prepend set",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "velocity-label",
          "maxclass": "comment",
          "patching_rect": [
            285.0,
            520.0,
            76.0,
            16.0
          ],
          "text": "VEL RANDOM",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            312,
            52,
            92,
            16
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "velocity-readout",
          "maxclass": "comment",
          "patching_rect": [
            291.0,
            520.0,
            38.0,
            18.0
          ],
          "text": "0",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            322,
            136,
            36,
            20
          ],
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "velocity-unit",
          "maxclass": "comment",
          "patching_rect": [
            329.0,
            520.0,
            30.0,
            18.0
          ],
          "text": "%",
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            358,
            136,
            36,
            20
          ],
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "panic-button",
          "maxclass": "live.text",
          "patching_rect": [
            700,
            55,
            80,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            324,
            12,
            80,
            24
          ],
          "parameter_enable": 0,
          "varname": "Panic",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "active": 1,
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "bgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "mode": 0,
          "appearance": 0,
          "parameter_mappable": 0,
          "text": "PANIC",
          "texton": "PANIC",
          "fontsize": 10,
          "fontface": 1,
          "activebgoncolor": [
            0.22,
            0.88,
            0.89,
            1.0
          ],
          "activetextcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "activetextoncolor": [
            0.055,
            0.066,
            0.075,
            1.0
          ],
          "bgoncolor": [
            0.22,
            0.88,
            0.89,
            1.0
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "textoncolor": [
            0.055,
            0.066,
            0.075,
            1.0
          ],
          "bordercolor": [
            0.19,
            0.23,
            0.25,
            1.0
          ],
          "focusbordercolor": [
            0.22,
            0.88,
            0.89,
            1.0
          ],
          "annotation": "Cancel scheduled repeats and release the notes held by MIDI Chance."
        }
      },
      {
        "box": {
          "id": "header-rule",
          "maxclass": "panel",
          "patching_rect": [
            12,
            556,
            456,
            1
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            44,
            392,
            1
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "background": 1,
          "ignoreclick": 1,
          "border": 0,
          "rounded": 0,
          "bgcolor": [
            0.19,
            0.23,
            0.25,
            1.0
          ]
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
            "device-ready",
            1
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
            "init-order",
            6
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
      },
      {
        "patchline": {
          "source": [
            "chance",
            0
          ],
          "destination": [
            "chance-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "chance-message",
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
            "chance",
            0
          ],
          "destination": [
            "chance-integer",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "chance-integer",
            0
          ],
          "destination": [
            "chance-readout-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "chance-readout-set",
            0
          ],
          "destination": [
            "chance-readout",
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
            "chance",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "repeats",
            0
          ],
          "destination": [
            "repeats-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "repeats-message",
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
            "repeats",
            0
          ],
          "destination": [
            "repeats-integer",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "repeats-integer",
            0
          ],
          "destination": [
            "repeats-readout-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "repeats-readout-set",
            0
          ],
          "destination": [
            "repeats-readout",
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
            "repeats",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "interval",
            0
          ],
          "destination": [
            "interval-message",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "interval-message",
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
            "interval",
            0
          ],
          "destination": [
            "interval-integer",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "interval-integer",
            0
          ],
          "destination": [
            "interval-readout-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "interval-readout-set",
            0
          ],
          "destination": [
            "interval-readout",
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
            "interval",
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
          ],
          "order": 0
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
            "velocity",
            0
          ],
          "destination": [
            "velocity-integer",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "velocity-integer",
            0
          ],
          "destination": [
            "velocity-readout-set",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "velocity-readout-set",
            0
          ],
          "destination": [
            "velocity-readout",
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
            "velocity",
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
      }
    ],
    "parameters": {
      "chance": [
        "Chance",
        "Chance",
        0
      ],
      "repeats": [
        "Repeats",
        "Repeats",
        0
      ],
      "interval": [
        "Interval",
        "Interval",
        0
      ],
      "velocity": [
        "Velocity Random",
        "Vel Rand",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "MIDI Chance",
          "parameters": [
            "chance",
            "repeats",
            "interval",
            "velocity",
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
        "name": "midi.chance.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      }
    ],
    "autosave": 0,
    "project": {
      "name": "MIDI Chance",
      "version": 1,
      "viewrect": [
        25.0,
        106.0,
        300.0,
        500.0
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
