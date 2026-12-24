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
      50.0,
      50.0,
      1180.0,
      980.0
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
    "devicewidth": 1018.0,
    "description": "Stereo parallel modal resonators and cascaded all-pass filter",
    "digest": "Edit conjugate poles, generate musical layouts, and inspect wet response",
    "tags": "Polaris audio effect modal allpass",
    "bgcolor": [
      0.055,
      0.066,
      0.075,
      1.0
    ],
    "autosave": 0,
    "project": {
      "name": "Polaris Modal",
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
      "amxdtype": 1633771873,
      "readonly": 0,
      "devpathtype": 0,
      "devpath": ".",
      "sortmode": 0,
      "viewmode": 0,
      "includepackages": 1
    },
    "boxes": [
      {
        "box": {
          "id": "pole-editor",
          "maxclass": "jsui",
          "patching_rect": [
            15.0,
            190.0,
            720.0,
            169.0
          ],
          "filename": "polaris.modal.ui.js",
          "varname": "PoleEditor",
          "numinlets": 1,
          "numoutlets": 6,
          "outlettype": [
            "",
            "",
            "",
            "",
            "",
            ""
          ],
          "presentation": 1,
          "presentation_rect": [
            0.0,
            0.0,
            720.0,
            169.0
          ],
          "parameter_enable": 0,
          "border": 0,
          "annotation": "Click to add a mode; drag either conjugate pole. DEL removes selection. Option/Alt-click the center of LINEAR Lo/Hi for numeric entry; double-click to reset each bound."
        }
      },
      {
        "box": {
          "id": "global-title",
          "maxclass": "comment",
          "patching_rect": [
            734.0,
            4.0,
            250.0,
            18.0
          ],
          "text": "GLOBAL",
          "presentation": 1,
          "presentation_rect": [
            732,
            4,
            274,
            18
          ],
          "fontsize": 10,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "mode-label",
          "maxclass": "comment",
          "patching_rect": [
            734.0,
            28.0,
            86.0,
            18.0
          ],
          "text": "MODE",
          "presentation": 1,
          "presentation_rect": [
            732,
            22,
            80,
            18
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "mode",
          "maxclass": "live.menu",
          "patching_rect": [
            750.0,
            200.0,
            86.0,
            22.0
          ],
          "presentation": 1,
          "presentation_rect": [
            732,
            40,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "bang"
          ],
          "parameter_enable": 1,
          "varname": "FilterMode",
          "items": [
            "Modal",
            ",",
            "All-pass"
          ],
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "activetextcolor": [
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
          "bgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": [
                "Modal",
                "All-pass"
              ],
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Filter Mode",
              "parameter_shortname": "Mode",
              "parameter_mmax": 1.0,
              "parameter_type": 2
            }
          },
          "fontsize": 11.0
        }
      },
      {
        "box": {
          "id": "radius-label",
          "maxclass": "comment",
          "patching_rect": [
            830.0,
            28.0,
            86.0,
            18.0
          ],
          "text": "RADIUS",
          "presentation": 1,
          "presentation_rect": [
            820,
            22,
            86,
            18
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "radius",
          "maxclass": "live.numbox",
          "patching_rect": [
            840.0,
            240.0,
            86.0,
            22.0
          ],
          "presentation": 1,
          "presentation_rect": [
            820,
            40,
            86,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "Radius",
          "appearance": 0,
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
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
          "fontsize": 11.0,
          "annotation": "Global pole radius. Type a value here; use the FINE strip below for 0.00001 steps, or Shift for 0.000001. This field still supports broad-range dragging.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0.9995
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Radius",
              "parameter_shortname": "Radius",
              "parameter_mmin": 0.05,
              "parameter_mmax": 0.99999,
              "parameter_type": 0,
              "parameter_unitstyle": 9,
              "parameter_defer": 1,
              "parameter_units": "%.6f"
            }
          }
        }
      },
      {
        "box": {
          "id": "rotate-label",
          "maxclass": "comment",
          "patching_rect": [
            926.0,
            28.0,
            86.0,
            18.0
          ],
          "text": "ROTATE",
          "presentation": 1,
          "presentation_rect": [
            914,
            22,
            92,
            18
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "rotate",
          "maxclass": "live.numbox",
          "patching_rect": [
            930.0,
            240.0,
            86.0,
            22.0
          ],
          "presentation": 1,
          "presentation_rect": [
            914,
            40,
            92,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "Rotate",
          "appearance": 0,
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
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
          "fontsize": 11.0,
          "annotation": "Add this many Hz to every transposed mode. Type a value here; use the FINE strip below for 1 Hz steps, or Shift for 0.1 Hz. Frequencies fold at DC and Nyquist.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0.0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Rotate",
              "parameter_shortname": "Rotate",
              "parameter_mmin": -12000.0,
              "parameter_mmax": 12000.0,
              "parameter_type": 0,
              "parameter_unitstyle": 9,
              "parameter_defer": 1,
              "parameter_units": "%.1f Hz"
            }
          }
        }
      },
      {
        "box": {
          "id": "transpose-label",
          "maxclass": "comment",
          "patching_rect": [
            734.0,
            91.0,
            86.0,
            18.0
          ],
          "text": "TRANSPOSE",
          "presentation": 1,
          "presentation_rect": [
            732,
            94,
            80,
            18
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "transpose",
          "maxclass": "live.numbox",
          "patching_rect": [
            750.0,
            290.0,
            86.0,
            22.0
          ],
          "presentation": 1,
          "presentation_rect": [
            732,
            112,
            80,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "Transpose",
          "appearance": 0,
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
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
          "fontsize": 11.0,
          "annotation": "Transpose all mode frequencies in semitones before applying Rotate.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0.0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Transpose",
              "parameter_shortname": "Transpose",
              "parameter_mmin": -24.0,
              "parameter_mmax": 24.0,
              "parameter_type": 0,
              "parameter_unitstyle": 7,
              "parameter_defer": 1
            }
          }
        }
      },
      {
        "box": {
          "id": "mix-label",
          "maxclass": "comment",
          "patching_rect": [
            830.0,
            91.0,
            86.0,
            18.0
          ],
          "text": "DRY / WET",
          "presentation": 1,
          "presentation_rect": [
            820,
            94,
            86,
            18
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "mix",
          "maxclass": "live.numbox",
          "patching_rect": [
            840.0,
            290.0,
            86.0,
            22.0
          ],
          "presentation": 1,
          "presentation_rect": [
            820,
            112,
            86,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "Mix",
          "appearance": 0,
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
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
          "fontsize": 11.0,
          "annotation": "Linear dry/wet blend. At 100% wet the settled all-pass response is flat; mixing dry introduces phase cancellation.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                100.0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Dry Wet",
              "parameter_shortname": "Dry/Wet",
              "parameter_mmin": 0.0,
              "parameter_mmax": 100.0,
              "parameter_type": 0,
              "parameter_unitstyle": 5,
              "parameter_defer": 1
            }
          }
        }
      },
      {
        "box": {
          "id": "output-label",
          "maxclass": "comment",
          "patching_rect": [
            926.0,
            91.0,
            86.0,
            18.0
          ],
          "text": "OUTPUT",
          "presentation": 1,
          "presentation_rect": [
            914,
            94,
            92,
            18
          ],
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1.0
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "output",
          "maxclass": "live.numbox",
          "patching_rect": [
            930.0,
            290.0,
            86.0,
            22.0
          ],
          "presentation": 1,
          "presentation_rect": [
            914,
            112,
            92,
            24
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "Output",
          "appearance": 0,
          "activebgcolor": [
            0.09,
            0.106,
            0.118,
            1.0
          ],
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1.0
          ],
          "activeslidercolor": [
            0.12,
            0.33,
            0.35,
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
          "fontsize": 11.0,
          "annotation": "Output gain in dB after the dry/wet blend.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0.0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Output",
              "parameter_shortname": "Output",
              "parameter_mmin": -60.0,
              "parameter_mmax": 24.0,
              "parameter_type": 0,
              "parameter_unitstyle": 4,
              "parameter_defer": 1
            }
          }
        }
      },
      {
        "box": {
          "id": "control-help",
          "maxclass": "comment",
          "patching_rect": [
            734.0,
            144.0,
            275.0,
            18.0
          ],
          "text": "TYPE A VALUE / SHIFT-DRAG FOR FINE",
          "presentation": 1,
          "presentation_rect": [
            732,
            144,
            274,
            18
          ],
          "fontsize": 9,
          "textcolor": [
            0.47,
            0.56,
            0.59,
            1.0
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "pole-state",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            385.0,
            330.0,
            22.0
          ],
          "text": "pattr PoleLayout @bindto PoleEditor",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ],
          "varname": "PoleLayout",
          "saved_object_attributes": {
            "parameter_enable": 1
          },
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Pole Layout",
              "parameter_shortname": "Poles",
              "parameter_type": 3,
              "parameter_invisible": 1,
              "parameter_initial_enable": 0
            }
          }
        }
      },
      {
        "box": {
          "id": "input",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            430.0,
            65.0,
            22.0
          ],
          "text": "plugin~",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "signal",
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "dsp-state",
          "maxclass": "newobj",
          "patching_rect": [
            150.0,
            430.0,
            65.0,
            22.0
          ],
          "text": "dspstate~",
          "numinlets": 1,
          "numoutlets": 4,
          "outlettype": [
            "int",
            "float",
            "int",
            "int"
          ]
        }
      },
      {
        "box": {
          "id": "sample-rate",
          "maxclass": "newobj",
          "patching_rect": [
            150.0,
            460.0,
            108.0,
            22.0
          ],
          "text": "prepend samplerate",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "clear",
          "maxclass": "message",
          "patching_rect": [
            530.0,
            430.0,
            65.0,
            22.0
          ],
          "text": "clear",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "ap-ramp",
          "maxclass": "newobj",
          "patching_rect": [
            360.0,
            430.0,
            126.0,
            22.0
          ],
          "text": "js polaris.cascade.js",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "left-modal",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            500.0,
            490.0,
            22.0
          ],
          "text": "mc.biquad~ 0 0 0 0 0 @chans 16 @replicate 1 @smooth 1",
          "numinlets": 6,
          "numoutlets": 1,
          "outlettype": [
            "multichannelsignal"
          ]
        }
      },
      {
        "box": {
          "id": "left-sum",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            535.0,
            150.0,
            22.0
          ],
          "text": "mc.mixdown~ 1 @autogain 0",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "multichannelsignal"
          ]
        }
      },
      {
        "box": {
          "id": "left-unpack",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            570.0,
            72.0,
            22.0
          ],
          "text": "mc.unpack~ 1",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "left-ap",
          "maxclass": "newobj",
          "patching_rect": [
            325.0,
            570.0,
            65.0,
            22.0
          ],
          "text": "cascade~",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "left-modal-gain",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            640.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "left-ap-gain",
          "maxclass": "newobj",
          "patching_rect": [
            215.0,
            640.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "left-wet",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            680.0,
            65.0,
            22.0
          ],
          "text": "+~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "left-wet-gain",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            735.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "left-dry-gain",
          "maxclass": "newobj",
          "patching_rect": [
            215.0,
            735.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "left-mix",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            780.0,
            65.0,
            22.0
          ],
          "text": "+~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "left-output",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            835.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-modal",
          "maxclass": "newobj",
          "patching_rect": [
            555.0,
            500.0,
            490.0,
            22.0
          ],
          "text": "mc.biquad~ 0 0 0 0 0 @chans 16 @replicate 1 @smooth 1",
          "numinlets": 6,
          "numoutlets": 1,
          "outlettype": [
            "multichannelsignal"
          ]
        }
      },
      {
        "box": {
          "id": "right-sum",
          "maxclass": "newobj",
          "patching_rect": [
            555.0,
            535.0,
            150.0,
            22.0
          ],
          "text": "mc.mixdown~ 1 @autogain 0",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "multichannelsignal"
          ]
        }
      },
      {
        "box": {
          "id": "right-unpack",
          "maxclass": "newobj",
          "patching_rect": [
            555.0,
            570.0,
            72.0,
            22.0
          ],
          "text": "mc.unpack~ 1",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-ap",
          "maxclass": "newobj",
          "patching_rect": [
            865.0,
            570.0,
            65.0,
            22.0
          ],
          "text": "cascade~",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-modal-gain",
          "maxclass": "newobj",
          "patching_rect": [
            555.0,
            640.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-ap-gain",
          "maxclass": "newobj",
          "patching_rect": [
            755.0,
            640.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-wet",
          "maxclass": "newobj",
          "patching_rect": [
            555.0,
            680.0,
            65.0,
            22.0
          ],
          "text": "+~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-wet-gain",
          "maxclass": "newobj",
          "patching_rect": [
            555.0,
            735.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-dry-gain",
          "maxclass": "newobj",
          "patching_rect": [
            755.0,
            735.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-mix",
          "maxclass": "newobj",
          "patching_rect": [
            555.0,
            780.0,
            65.0,
            22.0
          ],
          "text": "+~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "right-output",
          "maxclass": "newobj",
          "patching_rect": [
            555.0,
            835.0,
            65.0,
            22.0
          ],
          "text": "*~",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "audio-out",
          "maxclass": "newobj",
          "patching_rect": [
            300.0,
            890.0,
            65.0,
            22.0
          ],
          "text": "plugout~",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "signal",
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "mode-message",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            50.0,
            72.0,
            22.0
          ],
          "text": "prepend mode",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "radius-message",
          "maxclass": "newobj",
          "patching_rect": [
            190.0,
            50.0,
            84.0,
            22.0
          ],
          "text": "prepend radius",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "rotate-message",
          "maxclass": "newobj",
          "patching_rect": [
            365.0,
            50.0,
            84.0,
            22.0
          ],
          "text": "prepend rotate",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "transpose-message",
          "maxclass": "newobj",
          "patching_rect": [
            540.0,
            50.0,
            102.0,
            22.0
          ],
          "text": "prepend transpose",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "mode-ramp",
          "maxclass": "message",
          "patching_rect": [
            340.0,
            615.0,
            50.0,
            22.0
          ],
          "text": "$1 20",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "mode-line",
          "maxclass": "newobj",
          "patching_rect": [
            400.0,
            615.0,
            65.0,
            22.0
          ],
          "text": "line~ 0.0",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "signal",
            "bang"
          ]
        }
      },
      {
        "box": {
          "id": "mode-inverse",
          "maxclass": "newobj",
          "patching_rect": [
            470.0,
            615.0,
            65.0,
            22.0
          ],
          "text": "!-~ 1.",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "mix-normalize",
          "maxclass": "newobj",
          "patching_rect": [
            750.0,
            390.0,
            65.0,
            22.0
          ],
          "text": "/ 100.",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "mix-ramp",
          "maxclass": "message",
          "patching_rect": [
            340.0,
            710.0,
            50.0,
            22.0
          ],
          "text": "$1 20",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "mix-line",
          "maxclass": "newobj",
          "patching_rect": [
            400.0,
            710.0,
            65.0,
            22.0
          ],
          "text": "line~ 1.0",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "signal",
            "bang"
          ]
        }
      },
      {
        "box": {
          "id": "mix-inverse",
          "maxclass": "newobj",
          "patching_rect": [
            470.0,
            710.0,
            65.0,
            22.0
          ],
          "text": "!-~ 1.",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "db-to-gain",
          "maxclass": "newobj",
          "patching_rect": [
            850.0,
            390.0,
            144.0,
            22.0
          ],
          "text": "expr pow(10., $f1 / 20.)",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "output-ramp",
          "maxclass": "message",
          "patching_rect": [
            340.0,
            810.0,
            50.0,
            22.0
          ],
          "text": "$1 20",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "output-line",
          "maxclass": "newobj",
          "patching_rect": [
            400.0,
            810.0,
            65.0,
            22.0
          ],
          "text": "line~ 1.0",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "signal",
            "bang"
          ]
        }
      },
      {
        "box": {
          "id": "device-ready",
          "maxclass": "newobj",
          "patching_rect": [
            15.0,
            10.0,
            90.0,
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
          "id": "defer-init",
          "maxclass": "newobj",
          "patching_rect": [
            120.0,
            10.0,
            65.0,
            22.0
          ],
          "text": "deferlow",
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "init-order",
          "maxclass": "newobj",
          "patching_rect": [
            215.0,
            10.0,
            102.0,
            22.0
          ],
          "text": "t b b b b b b b b",
          "numinlets": 1,
          "numoutlets": 8,
          "outlettype": [
            "bang",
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
          "id": "radius-fine",
          "maxclass": "jsui",
          "patching_rect": [
            840.0,
            270.0,
            86.0,
            16.0
          ],
          "filename": "polaris.radius.fine.js",
          "varname": "RadiusFine",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "presentation": 1,
          "presentation_rect": [
            820,
            68,
            86,
            16
          ],
          "parameter_enable": 0,
          "border": 0,
          "annotation": "Click minus/plus or drag FINE vertically: 0.00001 per step/pixel; hold Shift for 0.000001. Updates the global Radius parameter."
        }
      },
      {
        "box": {
          "id": "radius-fine-sync",
          "maxclass": "newobj",
          "text": "prepend set",
          "patching_rect": [
            840.0,
            370.0,
            80.0,
            22.0
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "rotate-fine",
          "maxclass": "jsui",
          "patching_rect": [
            930.0,
            270.0,
            86.0,
            16.0
          ],
          "filename": "polaris.rotate.fine.js",
          "varname": "RotateFine",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "presentation": 1,
          "presentation_rect": [
            914,
            68,
            92,
            16
          ],
          "parameter_enable": 0,
          "border": 0,
          "annotation": "Click minus/plus or drag FINE vertically: 1 Hz per step/pixel; hold Shift for 0.1 Hz. Updates the global Rotate parameter."
        }
      },
      {
        "box": {
          "id": "rotate-fine-sync",
          "maxclass": "newobj",
          "text": "prepend set",
          "patching_rect": [
            930.0,
            370.0,
            80.0,
            22.0
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "linear-input-route",
          "maxclass": "newobj",
          "text": "route low high",
          "patching_rect": [
            15.0,
            780.0,
            90.0,
            22.0
          ],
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
          "id": "low-dialog",
          "maxclass": "newobj",
          "text": "dialog @mode 0 @label \"Lo frequency (Hz; e.g. 220 or 1.76k)\"",
          "patching_rect": [
            15.0,
            815.0,
            292.0,
            22.0
          ],
          "numinlets": 2,
          "numoutlets": 3,
          "outlettype": [
            "",
            "bang",
            "bang"
          ]
        }
      },
      {
        "box": {
          "id": "low-dialog-symbol",
          "maxclass": "newobj",
          "text": "route symbol",
          "patching_rect": [
            15.0,
            850.0,
            85.0,
            22.0
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ]
        }
      },
      {
        "box": {
          "id": "low-input-message",
          "maxclass": "newobj",
          "text": "prepend linearinput low",
          "patching_rect": [
            15.0,
            885.0,
            150.0,
            22.0
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "high-dialog",
          "maxclass": "newobj",
          "text": "dialog @mode 0 @label \"Hi frequency (Hz; e.g. 220 or 1.76k)\"",
          "patching_rect": [
            325.0,
            815.0,
            292.0,
            22.0
          ],
          "numinlets": 2,
          "numoutlets": 3,
          "outlettype": [
            "",
            "bang",
            "bang"
          ]
        }
      },
      {
        "box": {
          "id": "high-dialog-symbol",
          "maxclass": "newobj",
          "text": "route symbol",
          "patching_rect": [
            325.0,
            850.0,
            85.0,
            22.0
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ]
        }
      },
      {
        "box": {
          "id": "high-input-message",
          "maxclass": "newobj",
          "text": "prepend linearinput high",
          "patching_rect": [
            325.0,
            885.0,
            150.0,
            22.0
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "linear-range-state",
          "maxclass": "newobj",
          "patching_rect": [
            365.0,
            385.0,
            160.0,
            22.0
          ],
          "text": "pattr LinearRange",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ],
          "varname": "LinearRange",
          "restore": [
            1,
            220.0,
            1760.0
          ],
          "saved_object_attributes": {
            "parameter_enable": 1,
            "parameter_mappable": 0,
            "thru": 2
          },
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Linear Range",
              "parameter_shortname": "Range",
              "parameter_type": 3,
              "parameter_invisible": 1,
              "parameter_initial_enable": 0
            }
          }
        }
      },
      {
        "box": {
          "id": "linear-range-restore",
          "maxclass": "newobj",
          "patching_rect": [
            365.0,
            420.0,
            130.0,
            22.0
          ],
          "text": "prepend linearrange",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "linear-range-ready",
          "maxclass": "newobj",
          "patching_rect": [
            640.0,
            10.0,
            50.0,
            22.0
          ],
          "text": "t b b",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "bang",
            "bang"
          ]
        }
      },
      {
        "box": {
          "id": "generator-settings-state",
          "maxclass": "newobj",
          "patching_rect": [
            550.0,
            385.0,
            175.0,
            22.0
          ],
          "text": "pattr GeneratorSettings",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ],
          "varname": "GeneratorSettings",
          "restore": [
            1,
            0,
            8,
            5,
            2,
            48,
            0,
            3,
            48
          ],
          "saved_object_attributes": {
            "parameter_enable": 1,
            "parameter_mappable": 0,
            "thru": 2
          },
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Generator Settings",
              "parameter_shortname": "Generator",
              "parameter_type": 3,
              "parameter_invisible": 1,
              "parameter_initial_enable": 0
            }
          }
        }
      },
      {
        "box": {
          "id": "generator-settings-restore",
          "maxclass": "newobj",
          "patching_rect": [
            550.0,
            420.0,
            180.0,
            22.0
          ],
          "text": "prepend generatorsettings",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "generator-settings-ready",
          "maxclass": "newobj",
          "patching_rect": [
            705.0,
            10.0,
            50.0,
            22.0
          ],
          "text": "t b b",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "bang",
            "bang"
          ]
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "input",
            0
          ],
          "destination": [
            "dsp-state",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "dsp-state",
            1
          ],
          "destination": [
            "sample-rate",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sample-rate",
            0
          ],
          "destination": [
            "pole-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pole-editor",
            2
          ],
          "destination": [
            "clear",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pole-editor",
            1
          ],
          "destination": [
            "ap-ramp",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "input",
            0
          ],
          "destination": [
            "left-modal",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "input",
            0
          ],
          "destination": [
            "left-ap",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pole-editor",
            0
          ],
          "destination": [
            "left-modal",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ap-ramp",
            0
          ],
          "destination": [
            "left-ap",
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
            "left-modal",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "left-modal",
            0
          ],
          "destination": [
            "left-sum",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-sum",
            0
          ],
          "destination": [
            "left-unpack",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-unpack",
            0
          ],
          "destination": [
            "left-modal-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-ap",
            0
          ],
          "destination": [
            "left-ap-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-modal-gain",
            0
          ],
          "destination": [
            "left-wet",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-ap-gain",
            0
          ],
          "destination": [
            "left-wet",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-wet",
            0
          ],
          "destination": [
            "left-wet-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "input",
            0
          ],
          "destination": [
            "left-dry-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-wet-gain",
            0
          ],
          "destination": [
            "left-mix",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-dry-gain",
            0
          ],
          "destination": [
            "left-mix",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "left-mix",
            0
          ],
          "destination": [
            "left-output",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "input",
            1
          ],
          "destination": [
            "right-modal",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "input",
            1
          ],
          "destination": [
            "right-ap",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pole-editor",
            0
          ],
          "destination": [
            "right-modal",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ap-ramp",
            0
          ],
          "destination": [
            "right-ap",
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
            "right-modal",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "right-modal",
            0
          ],
          "destination": [
            "right-sum",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-sum",
            0
          ],
          "destination": [
            "right-unpack",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-unpack",
            0
          ],
          "destination": [
            "right-modal-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-ap",
            0
          ],
          "destination": [
            "right-ap-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-modal-gain",
            0
          ],
          "destination": [
            "right-wet",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-ap-gain",
            0
          ],
          "destination": [
            "right-wet",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-wet",
            0
          ],
          "destination": [
            "right-wet-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "input",
            1
          ],
          "destination": [
            "right-dry-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-wet-gain",
            0
          ],
          "destination": [
            "right-mix",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-dry-gain",
            0
          ],
          "destination": [
            "right-mix",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-mix",
            0
          ],
          "destination": [
            "right-output",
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
            "ap-ramp",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "left-output",
            0
          ],
          "destination": [
            "audio-out",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "right-output",
            0
          ],
          "destination": [
            "audio-out",
            1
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
            "pole-editor",
            0
          ]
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
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "radius-message",
            0
          ],
          "destination": [
            "pole-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rotate",
            0
          ],
          "destination": [
            "rotate-message",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "rotate-message",
            0
          ],
          "destination": [
            "pole-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose",
            0
          ],
          "destination": [
            "transpose-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "transpose-message",
            0
          ],
          "destination": [
            "pole-editor",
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
            "mode-ramp",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mode-ramp",
            0
          ],
          "destination": [
            "mode-line",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mode-line",
            0
          ],
          "destination": [
            "mode-inverse",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mode-line",
            0
          ],
          "destination": [
            "left-ap-gain",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mode-inverse",
            0
          ],
          "destination": [
            "left-modal-gain",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mode-line",
            0
          ],
          "destination": [
            "right-ap-gain",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mode-inverse",
            0
          ],
          "destination": [
            "right-modal-gain",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix",
            0
          ],
          "destination": [
            "mix-normalize",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-normalize",
            0
          ],
          "destination": [
            "mix-ramp",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-ramp",
            0
          ],
          "destination": [
            "mix-line",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-line",
            0
          ],
          "destination": [
            "mix-inverse",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-line",
            0
          ],
          "destination": [
            "left-wet-gain",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-inverse",
            0
          ],
          "destination": [
            "left-dry-gain",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-line",
            0
          ],
          "destination": [
            "right-wet-gain",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-inverse",
            0
          ],
          "destination": [
            "right-dry-gain",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "output",
            0
          ],
          "destination": [
            "db-to-gain",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "db-to-gain",
            0
          ],
          "destination": [
            "output-ramp",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "output-ramp",
            0
          ],
          "destination": [
            "output-line",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "output-line",
            0
          ],
          "destination": [
            "left-output",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "output-line",
            0
          ],
          "destination": [
            "right-output",
            1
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
            "defer-init",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "defer-init",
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
            0
          ],
          "destination": [
            "linear-range-ready",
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
            "output",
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
            "mix",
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
            "mode",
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
            "transpose",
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
            "rotate",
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
            "radius",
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
            "dsp-state",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "radius",
            0
          ],
          "destination": [
            "radius-fine-sync",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "radius-fine-sync",
            0
          ],
          "destination": [
            "radius-fine",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "radius-fine",
            0
          ],
          "destination": [
            "radius",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rotate",
            0
          ],
          "destination": [
            "rotate-fine-sync",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "rotate-fine-sync",
            0
          ],
          "destination": [
            "rotate-fine",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rotate-fine",
            0
          ],
          "destination": [
            "rotate",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pole-editor",
            3
          ],
          "destination": [
            "linear-input-route",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linear-input-route",
            0
          ],
          "destination": [
            "low-dialog",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "low-dialog",
            0
          ],
          "destination": [
            "low-dialog-symbol",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "low-dialog-symbol",
            0
          ],
          "destination": [
            "low-input-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "low-input-message",
            0
          ],
          "destination": [
            "pole-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linear-input-route",
            1
          ],
          "destination": [
            "high-dialog",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "high-dialog",
            0
          ],
          "destination": [
            "high-dialog-symbol",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "high-dialog-symbol",
            0
          ],
          "destination": [
            "high-input-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "high-input-message",
            0
          ],
          "destination": [
            "pole-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pole-editor",
            4
          ],
          "destination": [
            "linear-range-state",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linear-range-state",
            0
          ],
          "destination": [
            "linear-range-restore",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linear-range-restore",
            0
          ],
          "destination": [
            "pole-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linear-range-ready",
            1
          ],
          "destination": [
            "linear-range-state",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "linear-range-ready",
            0
          ],
          "destination": [
            "generator-settings-ready",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pole-editor",
            5
          ],
          "destination": [
            "generator-settings-state",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "generator-settings-state",
            0
          ],
          "destination": [
            "generator-settings-restore",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "generator-settings-restore",
            0
          ],
          "destination": [
            "pole-editor",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "generator-settings-ready",
            1
          ],
          "destination": [
            "generator-settings-state",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "generator-settings-ready",
            0
          ],
          "destination": [
            "pole-editor",
            0
          ]
        }
      }
    ],
    "parameters": {
      "mode": [
        "Filter Mode",
        "Mode",
        0
      ],
      "radius": [
        "Radius",
        "Radius",
        0
      ],
      "rotate": [
        "Rotate",
        "Rotate",
        0
      ],
      "transpose": [
        "Transpose",
        "Transpose",
        0
      ],
      "mix": [
        "Dry Wet",
        "Dry/Wet",
        0
      ],
      "output": [
        "Output",
        "Output",
        0
      ],
      "pole-state": [
        "Pole Layout",
        "Poles",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Polaris",
          "parameters": [
            "mode",
            "radius",
            "rotate",
            "transpose",
            "mix",
            "output",
            "-",
            "-"
          ]
        }
      },
      "inherited_shortname": 1,
      "linear-range-state": [
        "Linear Range",
        "Range",
        0
      ],
      "generator-settings-state": [
        "Generator Settings",
        "Generator",
        0
      ]
    },
    "dependency_cache": [
      {
        "name": "polaris.modal.ui.js",
        "patcherrelativepath": "../jsui",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "polaris.poles.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "polaris.cascade.js",
        "patcherrelativepath": "../javascript",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "polaris.radius.fine.js",
        "patcherrelativepath": "../jsui",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "polaris.rotate.fine.js",
        "patcherrelativepath": "../jsui",
        "type": "TEXT",
        "implicit": 1
      }
    ]
  }
}
