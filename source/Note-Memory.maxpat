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
      1100,
      850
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
    "devicewidth": 840,
    "description": "Remember MIDI pitches on a two-row piano and audition the selected chord",
    "digest": "Persistent note memory with MIDI passthrough and chord playback",
    "tags": "MIDI piano keyboard note memory chord utility",
    "bgcolor": [
      0.055,
      0.066,
      0.075,
      1
    ],
    "boxes": [
      {
        "box": {
          "id": "header",
          "maxclass": "panel",
          "patching_rect": [
            0,
            0,
            840,
            44
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            840,
            44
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
            136,
            24
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            12,
            136,
            24
          ],
          "text": "NOTE MEMORY",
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
            156,
            16,
            160,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            156,
            16,
            160,
            16
          ],
          "text": "REMEMBER / EDIT / AUDITION",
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
          "id": "piano",
          "maxclass": "jsui",
          "patching_rect": [
            12,
            44,
            816,
            104
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "presentation": 1,
          "presentation_rect": [
            12,
            44,
            816,
            104
          ],
          "filename": "note.memory.ui.js",
          "varname": "NoteMemory_Piano",
          "outlettype": [
            ""
          ],
          "parameter_enable": 0,
          "border": 0,
          "ignoreclick": 0,
          "background": 0,
          "annotation": "Click to select or deselect. Incoming Note On remembers the exact pitch; Note Off leaves it selected. Upper row 0-59, lower row 60-127. C3 = MIDI 60."
        }
      },
      {
        "box": {
          "id": "velocity-label",
          "maxclass": "comment",
          "patching_rect": [
            332,
            16,
            56,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            332,
            16,
            56,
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
            392,
            12,
            72,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            392,
            12,
            72,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NoteMemory_velocity",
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
          "annotation": "Velocity 1-127 for the next PLAY. Drag vertically or type a value.",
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
          "id": "velocity-message",
          "maxclass": "newobj",
          "patching_rect": [
            210,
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
            210,
            200,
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
          "id": "length-label",
          "maxclass": "comment",
          "patching_rect": [
            480,
            16,
            48,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            480,
            16,
            48,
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
            532,
            12,
            112,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            532,
            12,
            112,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "parameter_mappable": 1,
          "varname": "NoteMemory_length",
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
          "annotation": "Gate length 1-10000 ms for the next PLAY. Sustain and instrument release tails may sound longer.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Note Length",
              "parameter_shortname": "Length",
              "parameter_mmin": 1,
              "parameter_mmax": 10000,
              "parameter_initial": [
                500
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
          "id": "length-message",
          "maxclass": "newobj",
          "patching_rect": [
            380,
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
            380,
            200,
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
          "id": "play",
          "maxclass": "live.text",
          "patching_rect": [
            660,
            12,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            660,
            12,
            80,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "mode": 0,
          "text": "PLAY",
          "texton": "PLAY",
          "parameter_enable": 0,
          "parameter_mappable": 0,
          "varname": "NoteMemory_play",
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
          "annotation": "Play the selected chord on channel 1. A new PLAY releases the previous generated chord. Empty selection does nothing."
        }
      },
      {
        "box": {
          "id": "clear",
          "maxclass": "live.text",
          "patching_rect": [
            748,
            12,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "presentation": 1,
          "presentation_rect": [
            748,
            12,
            80,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "mode": 0,
          "text": "CLEAR",
          "texton": "CLEAR",
          "parameter_enable": 0,
          "parameter_mappable": 0,
          "varname": "NoteMemory_clear",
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
          "annotation": "Forget all selected pitches. Input MIDI and already generated note lengths remain unchanged."
        }
      },
      {
        "box": {
          "id": "footer",
          "maxclass": "comment",
          "patching_rect": [
            12,
            152,
            320,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            12,
            152,
            320,
            16
          ],
          "text": "Click keys to edit silently. PLAY auditions the selection.",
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
          "id": "octaves",
          "maxclass": "comment",
          "patching_rect": [
            588,
            152,
            240,
            16
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "presentation": 1,
          "presentation_rect": [
            588,
            152,
            240,
            16
          ],
          "text": "Upper 0–59  /  Lower 60–127  /  MIDI 60 = C3",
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
          "id": "selection-state",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            290,
            306,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "text": "pattr NoteMemory_Selection @bindto NoteMemory_Piano",
          "varname": "NoteMemory_Selection",
          "outlettype": [
            "",
            "",
            ""
          ],
          "saved_object_attributes": {
            "parameter_enable": 1,
            "parameter_mappable": 0
          },
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Remembered Notes",
              "parameter_shortname": "Notes",
              "parameter_type": 3,
              "parameter_invisible": 1,
              "parameter_initial_enable": 0
            }
          }
        }
      },
      {
        "box": {
          "id": "midi-in",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            340,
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
            400,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "js note.memory.js"
        }
      },
      {
        "box": {
          "id": "midi-out",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            455,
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
          "id": "play-message",
          "maxclass": "message",
          "patching_rect": [
            210,
            345,
            100,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "play"
        }
      },
      {
        "box": {
          "id": "clear-message",
          "maxclass": "message",
          "patching_rect": [
            350,
            345,
            100,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "forgetall"
        }
      },
      {
        "box": {
          "id": "device-ready",
          "maxclass": "newobj",
          "patching_rect": [
            620,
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
            620,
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
            620,
            380,
            85,
            22
          ],
          "numinlets": 1,
          "numoutlets": 6,
          "text": "t b b b b b b"
        }
      },
      {
        "box": {
          "id": "reset-message",
          "maxclass": "message",
          "patching_rect": [
            20,
            510,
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
          "id": "device-path",
          "maxclass": "newobj",
          "patching_rect": [
            620,
            435,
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
            475,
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
            515,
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
            840,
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
            840,
            380,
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
            620,
            580,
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
            620,
            620,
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
            620,
            660,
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
            4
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
            3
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
            "engine",
            1
          ],
          "destination": [
            "piano",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "piano",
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
            "play",
            0
          ],
          "destination": [
            "play-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "play-message",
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
            "clear",
            0
          ],
          "destination": [
            "clear-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "clear-message",
            0
          ],
          "destination": [
            "piano",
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
            5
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
            "piano",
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
      "selection-state": [
        "Remembered Notes",
        "Notes",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Note Memory",
          "parameters": [
            "velocity",
            "length",
            "-",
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
        "name": "note.memory.ui.js",
        "patcherrelativepath": "../jsui",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "note.memory.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      }
    ],
    "autosave": 0,
    "project": {
      "name": "Note Memory",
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
