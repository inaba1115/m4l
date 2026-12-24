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
    "rect": [80.0, 80.0, 900.0, 560.0],
    "bglocked": 0,
    "openinpresentation": 1,
    "default_fontsize": 12.0,
    "default_fontface": 0,
    "default_fontname": "Arial",
    "gridonopen": 1,
    "gridsize": [15.0, 15.0],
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
    "devicewidth": 440.0,
    "description": "MIDI-triggered excitation source for Polaris resonators",
    "digest": "Generate impulse, noise-burst, or pluck excitation",
    "tags": "Polaris instrument excitation",
    "bgcolor": [0.055, 0.066, 0.075, 1.0],
    "boxes": [
      {
        "box": {
          "id": "obj-1",
          "maxclass": "newobj",
          "text": "notein",
          "patching_rect": [45.0, 45.0, 45.0, 22.0],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": ["int", "int", "int"]
        }
      },
      {
        "box": {
          "id": "obj-2",
          "maxclass": "newobj",
          "text": "t b i",
          "patching_rect": [120.0, 125.0, 39.0, 22.0],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": ["bang", "int"]
        }
      },
      {
        "box": {
          "id": "obj-3",
          "maxclass": "newobj",
          "text": "/ 127.",
          "patching_rect": [190.0, 165.0, 46.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": ["float"]
        }
      },
      {
        "box": {
          "id": "obj-4",
          "maxclass": "newobj",
          "text": "sig~",
          "patching_rect": [190.0, 205.0, 34.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": ["signal"]
        }
      },
      {
        "box": {
          "id": "obj-5",
          "maxclass": "newobj",
          "text": "sel 0",
          "patching_rect": [120.0, 85.0, 36.0, 22.0],
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": ["bang", ""]
        }
      },
      {
        "box": {
          "id": "obj-7",
          "maxclass": "newobj",
          "text": "click~",
          "patching_rect": [120.0, 205.0, 41.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": ["signal"]
        }
      },
      {
        "box": {
          "id": "obj-8",
          "maxclass": "newobj",
          "text": "gen~ polaris.exciter",
          "patching_rect": [120.0, 270.0, 126.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": ["signal"]
        }
      },
      {
        "box": {
          "id": "obj-9",
          "maxclass": "newobj",
          "text": "plugout~",
          "patching_rect": [120.0, 330.0, 53.0, 22.0],
          "numinlets": 2,
          "numoutlets": 0
        }
      },
      {
        "box": {
          "id": "obj-10",
          "maxclass": "newobj",
          "text": "live.thisdevice",
          "patching_rect": [340.0, 265.0, 92.0, 22.0],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": ["bang", "int", "int"]
        }
      },
      {
        "box": {
          "id": "obj-11",
          "maxclass": "live.menu",
          "patching_rect": [340.0, 70.0, 100.0, 15.0],
          "presentation": 1,
          "presentation_rect": [12.0, 92.0, 112.0, 24.0],
          "parameter_enable": 1,
          "varname": "Excitation",
          "items": ["Impulse", ",", "Noise", ",", "Pluck"],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": ["", "bang"],
          "activebgcolor": [0.09, 0.106, 0.118, 1.0],
          "activetextcolor": [0.22, 0.88, 0.89, 1.0],
          "bgcolor": [0.09, 0.106, 0.118, 1.0],
          "textcolor": [0.22, 0.88, 0.89, 1.0],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": ["Impulse", "Noise", "Pluck"],
              "parameter_initial": [2],
              "parameter_initial_enable": 1,
              "parameter_longname": "Excitation",
              "parameter_mmax": 2.0,
              "parameter_shortname": "Type",
              "parameter_type": 2
            }
          },
          "fontsize": 11.0,
          "bordercolor": [0.19, 0.23, 0.25, 1.0],
          "focusbordercolor": [0.22, 0.88, 0.89, 1.0],
          "hltcolor": [0.22, 0.88, 0.89, 1.0],
          "hlttextcolor": [0.055, 0.066, 0.075, 1.0]
        }
      },
      {
        "box": {
          "id": "obj-12",
          "maxclass": "newobj",
          "text": "prepend mode",
          "patching_rect": [340.0, 105.0, 88.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-13",
          "maxclass": "live.dial",
          "patching_rect": [470.0, 70.0, 44.0, 48.0],
          "presentation": 1,
          "presentation_rect": [156.0, 76.0, 56.0, 56.0],
          "parameter_enable": 1,
          "varname": "Level",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": ["", "float"],
          "appearance": 3,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [0.5],
              "parameter_initial_enable": 1,
              "parameter_longname": "Level",
              "parameter_mmax": 1.0,
              "parameter_mmin": 0.0,
              "parameter_shortname": "Level",
              "parameter_type": 0,
              "parameter_unitstyle": 1
            }
          },
          "annotation": "Overall output amplitude: 0% is silent, 100% is unity gain. Applies to MIDI and manual triggers.",
          "shownumber": 0,
          "showname": 0,
          "valuepopup": 0,
          "focusbordercolor": [0.22, 0.88, 0.89, 1.0]
        }
      },
      {
        "box": {
          "id": "obj-14",
          "maxclass": "newobj",
          "text": "prepend level",
          "patching_rect": [470.0, 140.0, 86.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-15",
          "maxclass": "live.dial",
          "patching_rect": [590.0, 70.0, 44.0, 48.0],
          "presentation": 1,
          "presentation_rect": [256.0, 76.0, 56.0, 56.0],
          "parameter_enable": 1,
          "varname": "Duration",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": ["", "float"],
          "appearance": 3,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [10.0],
              "parameter_initial_enable": 1,
              "parameter_longname": "Duration",
              "parameter_mmax": 2000.0,
              "parameter_mmin": 1.0,
              "parameter_shortname": "Duration",
              "parameter_type": 0,
              "parameter_unitstyle": 2
            }
          },
          "annotation": "Noise / Pluck length in milliseconds. Impulse uses one sample and keeps the stored duration.",
          "shownumber": 0,
          "showname": 0,
          "valuepopup": 0,
          "focusbordercolor": [0.22, 0.88, 0.89, 1.0]
        }
      },
      {
        "box": {
          "id": "obj-16",
          "maxclass": "newobj",
          "text": "prepend duration_ms",
          "patching_rect": [590.0, 140.0, 122.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-17",
          "maxclass": "live.dial",
          "patching_rect": [725.0, 70.0, 44.0, 48.0],
          "presentation": 1,
          "presentation_rect": [356.0, 76.0, 56.0, 56.0],
          "parameter_enable": 1,
          "varname": "VelocityAmount",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": ["", "float"],
          "appearance": 3,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [1.0],
              "parameter_initial_enable": 1,
              "parameter_longname": "Velocity Amount",
              "parameter_mmax": 1.0,
              "parameter_mmin": 0.0,
              "parameter_shortname": "Velocity",
              "parameter_type": 0,
              "parameter_unitstyle": 1
            }
          },
          "annotation": "MIDI velocity sensitivity: 0% ignores note velocity, 100% follows it. Velocity 127 always gives full amplitude.",
          "shownumber": 0,
          "showname": 0,
          "valuepopup": 0,
          "focusbordercolor": [0.22, 0.88, 0.89, 1.0]
        }
      },
      {
        "box": {
          "id": "obj-18",
          "maxclass": "newobj",
          "text": "prepend velocity_amount",
          "patching_rect": [725.0, 140.0, 143.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-19",
          "maxclass": "live.text",
          "patching_rect": [340.0, 190.0, 100.0, 24.0],
          "presentation": 1,
          "presentation_rect": [328.0, 12.0, 100.0, 24.0],
          "parameter_enable": 0,
          "parameter_mappable": 0,
          "varname": "ManualTrigger",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": ["", ""],
          "mode": 0,
          "active": 1,
          "appearance": 0,
          "text": "TRIGGER",
          "texton": "TRIGGER",
          "fontsize": 10.0,
          "fontface": 1,
          "activebgcolor": [0.09, 0.106, 0.118, 1.0],
          "activebgoncolor": [0.22, 0.88, 0.89, 1.0],
          "activetextcolor": [0.83, 0.88, 0.9, 1.0],
          "activetextoncolor": [0.055, 0.066, 0.075, 1.0],
          "bgcolor": [0.09, 0.106, 0.118, 1.0],
          "bgoncolor": [0.22, 0.88, 0.89, 1.0],
          "textcolor": [0.83, 0.88, 0.9, 1.0],
          "bordercolor": [0.19, 0.23, 0.25, 1.0],
          "focusbordercolor": [0.22, 0.88, 0.89, 1.0],
          "annotation": "Trigger one burst at maximum velocity (127). Velocity Amount does not change manual triggers."
        }
      },
      {
        "box": {
          "id": "obj-21",
          "maxclass": "newobj",
          "text": "deferlow",
          "patching_rect": [340.0, 305.0, 54.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": ["bang"]
        }
      },
      {
        "box": {
          "id": "obj-22",
          "maxclass": "newobj",
          "text": "t b b b b",
          "patching_rect": [340.0, 345.0, 68.0, 22.0],
          "numinlets": 1,
          "numoutlets": 4,
          "outlettype": ["bang", "bang", "bang", "bang"]
        }
      },
      {
        "box": {
          "id": "obj-31",
          "maxclass": "newobj",
          "text": "t b 1.",
          "patching_rect": [390.0, 225.0, 43.0, 22.0],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": ["bang", "float"]
        }
      },
      {
        "box": {
          "id": "obj-23",
          "maxclass": "comment",
          "text": "POLARIS",
          "patching_rect": [340.0, 20.0, 160.0, 24.0],
          "presentation": 1,
          "presentation_rect": [12.0, 12.0, 88.0, 24.0],
          "fontsize": 16.0,
          "fontface": 1,
          "textcolor": [0.83, 0.88, 0.9, 1.0],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-24",
          "maxclass": "comment",
          "text": "EXCITER",
          "patching_rect": [510.0, 20.0, 160.0, 24.0],
          "presentation": 1,
          "presentation_rect": [100.0, 12.0, 88.0, 24.0],
          "fontsize": 16.0,
          "textcolor": [0.22, 0.88, 0.89, 1.0],
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "obj-25",
          "maxclass": "comment",
          "text": "TYPE",
          "patching_rect": [340.0, 225.0, 50.0, 18.0],
          "presentation": 1,
          "presentation_rect": [12.0, 52.0, 112.0, 16.0],
          "fontsize": 10.0,
          "textcolor": [0.59, 0.67, 0.7, 1.0],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-26",
          "maxclass": "comment",
          "text": "LEVEL",
          "patching_rect": [470.0, 225.0, 50.0, 18.0],
          "presentation": 1,
          "presentation_rect": [140.0, 52.0, 88.0, 16.0],
          "fontsize": 10.0,
          "textcolor": [0.59, 0.67, 0.7, 1.0],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-27",
          "maxclass": "comment",
          "text": "DURATION",
          "patching_rect": [590.0, 225.0, 65.0, 18.0],
          "presentation": 1,
          "presentation_rect": [236.0, 52.0, 96.0, 16.0],
          "fontsize": 10.0,
          "textcolor": [0.59, 0.67, 0.7, 1.0],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-28",
          "maxclass": "comment",
          "text": "VEL AMOUNT",
          "patching_rect": [725.0, 225.0, 65.0, 18.0],
          "presentation": 1,
          "presentation_rect": [340.0, 52.0, 88.0, 16.0],
          "fontsize": 10.0,
          "textcolor": [0.59, 0.67, 0.7, 1.0],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-29",
          "maxclass": "panel",
          "patching_rect": [790.0, 20.0, 84.0, 1.0],
          "presentation": 1,
          "presentation_rect": [12.0, 44.0, 416.0, 1.0],
          "background": 1,
          "ignoreclick": 1,
          "border": 0,
          "rounded": 0,
          "bgcolor": [0.19, 0.23, 0.25, 1.0]
        }
      },
      {
        "box": {
          "id": "obj-32",
          "maxclass": "newobj",
          "text": "* 100.",
          "patching_rect": [470.0, 290.0, 50.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-33",
          "maxclass": "newobj",
          "text": "round 1",
          "patching_rect": [470.0, 330.0, 55.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": ["float"]
        }
      },
      {
        "box": {
          "id": "obj-34",
          "maxclass": "comment",
          "text": "50",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [229.0, 460.0, 32.0, 18.0],
          "presentation": 1,
          "presentation_rect": [156.0, 136.0, 32.0, 20.0],
          "fontsize": 11.0,
          "textjustification": 2,
          "textcolor": [0.83, 0.88, 0.9, 1.0],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-35",
          "maxclass": "newobj",
          "text": "* 100.",
          "patching_rect": [725.0, 290.0, 50.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-36",
          "maxclass": "newobj",
          "text": "round 1",
          "patching_rect": [725.0, 330.0, 55.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": ["float"]
        }
      },
      {
        "box": {
          "id": "obj-37",
          "maxclass": "comment",
          "text": "100",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [395.0, 460.0, 32.0, 18.0],
          "presentation": 1,
          "presentation_rect": [356.0, 136.0, 32.0, 20.0],
          "fontsize": 11.0,
          "textjustification": 2,
          "textcolor": [0.83, 0.88, 0.9, 1.0],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-38",
          "maxclass": "newobj",
          "text": "sprintf set %.1f ms",
          "patching_rect": [590.0, 370.0, 125.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-39",
          "maxclass": "comment",
          "text": "10.0 ms",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [300.0, 430.0, 78.0, 18.0],
          "presentation": 1,
          "presentation_rect": [236.0, 136.0, 96.0, 20.0],
          "fontsize": 11.0,
          "textjustification": 1,
          "textcolor": [0.83, 0.88, 0.9, 1.0],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-40",
          "maxclass": "newobj",
          "text": "prepend set",
          "patching_rect": [470.0, 410.0, 78.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-41",
          "maxclass": "newobj",
          "text": "prepend set",
          "patching_rect": [725.0, 410.0, 78.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-42",
          "maxclass": "comment",
          "text": "%",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [261.0, 460.0, 16.0, 18.0],
          "presentation": 1,
          "presentation_rect": [188.0, 136.0, 20.0, 20.0],
          "fontsize": 11.0,
          "textjustification": 0,
          "textcolor": [0.83, 0.88, 0.9, 1.0],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-43",
          "maxclass": "comment",
          "text": "%",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [427.0, 460.0, 16.0, 18.0],
          "presentation": 1,
          "presentation_rect": [388.0, 136.0, 20.0, 20.0],
          "fontsize": 11.0,
          "textjustification": 0,
          "textcolor": [0.83, 0.88, 0.9, 1.0],
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "obj-44",
          "maxclass": "newobj",
          "text": "int",
          "patching_rect": [470.0, 370.0, 32.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": ["int"]
        }
      },
      {
        "box": {
          "id": "obj-45",
          "maxclass": "newobj",
          "text": "int",
          "patching_rect": [725.0, 370.0, 32.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": ["int"]
        }
      },
      {
        "box": {
          "id": "obj-46",
          "maxclass": "newobj",
          "text": "> 0",
          "patching_rect": [45.0, 395.0, 38.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": ["int"]
        }
      },
      {
        "box": {
          "id": "obj-47",
          "maxclass": "newobj",
          "text": "prepend active",
          "patching_rect": [45.0, 435.0, 96.0, 22.0],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-48",
          "maxclass": "newobj",
          "text": "sel 0 1",
          "patching_rect": [155.0, 435.0, 56.0, 22.0],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": ["bang", "bang", ""]
        }
      },
      {
        "box": {
          "id": "obj-49",
          "maxclass": "message",
          "text": "set DURATION OFF",
          "patching_rect": [155.0, 495.0, 130.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [""]
        }
      },
      {
        "box": {
          "id": "obj-50",
          "maxclass": "message",
          "text": "set DURATION",
          "patching_rect": [300.0, 495.0, 110.0, 22.0],
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [""]
        }
      }
    ],
    "lines": [
      { "patchline": { "source": ["obj-2", 1], "destination": ["obj-3", 0] } },
      { "patchline": { "source": ["obj-3", 0], "destination": ["obj-4", 0] } },
      { "patchline": { "source": ["obj-4", 0], "destination": ["obj-8", 1] } },
      { "patchline": { "source": ["obj-31", 1], "destination": ["obj-4", 0] } },
      { "patchline": { "source": ["obj-31", 0], "destination": ["obj-7", 0] } },
      { "patchline": { "source": ["obj-7", 0], "destination": ["obj-8", 0] } },
      { "patchline": { "source": ["obj-8", 0], "destination": ["obj-9", 0] } },
      { "patchline": { "source": ["obj-8", 0], "destination": ["obj-9", 1] } },
      { "patchline": { "source": ["obj-11", 0], "destination": ["obj-12", 0], "order": 0 } },
      { "patchline": { "source": ["obj-11", 0], "destination": ["obj-46", 0], "order": 1 } },
      { "patchline": { "source": ["obj-46", 0], "destination": ["obj-47", 0], "order": 0 } },
      { "patchline": { "source": ["obj-47", 0], "destination": ["obj-15", 0] } },
      { "patchline": { "source": ["obj-46", 0], "destination": ["obj-48", 0], "order": 1 } },
      { "patchline": { "source": ["obj-48", 0], "destination": ["obj-49", 0] } },
      { "patchline": { "source": ["obj-48", 1], "destination": ["obj-50", 0] } },
      { "patchline": { "source": ["obj-49", 0], "destination": ["obj-27", 0] } },
      { "patchline": { "source": ["obj-50", 0], "destination": ["obj-27", 0] } },
      { "patchline": { "source": ["obj-12", 0], "destination": ["obj-8", 0] } },
      { "patchline": { "source": ["obj-13", 0], "destination": ["obj-14", 0], "order": 0 } },
      { "patchline": { "source": ["obj-14", 0], "destination": ["obj-8", 0] } },
      { "patchline": { "source": ["obj-15", 0], "destination": ["obj-16", 0], "order": 0 } },
      { "patchline": { "source": ["obj-16", 0], "destination": ["obj-8", 0] } },
      { "patchline": { "source": ["obj-17", 0], "destination": ["obj-18", 0], "order": 0 } },
      { "patchline": { "source": ["obj-18", 0], "destination": ["obj-8", 0] } },
      { "patchline": { "source": ["obj-21", 0], "destination": ["obj-22", 0] } },
      { "patchline": { "source": ["obj-22", 3], "destination": ["obj-11", 0] } },
      { "patchline": { "source": ["obj-22", 2], "destination": ["obj-13", 0] } },
      { "patchline": { "source": ["obj-22", 1], "destination": ["obj-15", 0] } },
      { "patchline": { "source": ["obj-22", 0], "destination": ["obj-17", 0] } },
      { "patchline": { "source": ["obj-1", 1], "destination": ["obj-5", 0] } },
      { "patchline": { "source": ["obj-5", 1], "destination": ["obj-2", 0] } },
      { "patchline": { "source": ["obj-2", 0], "destination": ["obj-7", 0] } },
      { "patchline": { "source": ["obj-19", 0], "destination": ["obj-31", 0] } },
      { "patchline": { "source": ["obj-10", 0], "destination": ["obj-21", 0] } },
      { "patchline": { "source": ["obj-13", 0], "destination": ["obj-32", 0], "order": 1 } },
      { "patchline": { "source": ["obj-32", 0], "destination": ["obj-33", 0] } },
      { "patchline": { "source": ["obj-33", 0], "destination": ["obj-44", 0] } },
      { "patchline": { "source": ["obj-40", 0], "destination": ["obj-34", 0] } },
      { "patchline": { "source": ["obj-17", 0], "destination": ["obj-35", 0], "order": 1 } },
      { "patchline": { "source": ["obj-35", 0], "destination": ["obj-36", 0] } },
      { "patchline": { "source": ["obj-36", 0], "destination": ["obj-45", 0] } },
      { "patchline": { "source": ["obj-41", 0], "destination": ["obj-37", 0] } },
      { "patchline": { "source": ["obj-15", 0], "destination": ["obj-38", 0], "order": 1 } },
      { "patchline": { "source": ["obj-38", 0], "destination": ["obj-39", 0] } },
      { "patchline": { "source": ["obj-44", 0], "destination": ["obj-40", 0] } },
      { "patchline": { "source": ["obj-45", 0], "destination": ["obj-41", 0] } }
    ],
    "parameters": {
      "obj-11": ["Excitation", "Type", 0],
      "obj-13": ["Level", "Level", 0],
      "obj-15": ["Duration", "Duration", 0],
      "obj-17": ["Velocity Amount", "Velocity", 0],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "",
          "parameters": ["obj-11", "obj-13", "obj-15", "obj-17", "-", "-", "-", "-"]
        }
      },
      "inherited_shortname": 1
    },
    "dependency_cache": [
      {
        "name": "polaris.exciter.gendsp",
        "patcherrelativepath": "../code",
        "type": "JSON",
        "implicit": 1
      }
    ],
    "autosave": 0,
    "project": {
      "name": "Polaris Exciter",
      "version": 1,
      "viewrect": [25.0, 106.0, 300.0, 500.0],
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
      "amxdtype": 1768515945,
      "readonly": 0,
      "devpathtype": 0,
      "devpath": ".",
      "sortmode": 0,
      "viewmode": 0,
      "includepackages": 1
    }
  }
}
