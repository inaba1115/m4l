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
      30,
      60,
      1400,
      1000
    ],
    "default_fontname": "Arial",
    "default_fontsize": 12,
    "boxes": [
      {
        "box": {
          "id": "mirage-delay-background",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            0,
            0,
            1050,
            169
          ],
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            1050,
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
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            12,
            4,
            184,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            4,
            184,
            24
          ],
          "text": "FFT MIRAGE DELAY",
          "fontname": "Arial",
          "fontsize": 16,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "subtitle",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            204,
            8,
            160,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            204,
            8,
            160,
            16
          ],
          "text": "SPECTRAL ECHO",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "plot-frame-l",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            52,
            32,
            336,
            52
          ],
          "presentation": 1,
          "presentation_rect": [
            52,
            32,
            336,
            52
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
          "id": "spectrogram-l",
          "maxclass": "spectroscope~",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            53,
            33,
            334,
            50
          ],
          "presentation": 1,
          "presentation_rect": [
            53,
            33,
            334,
            50
          ],
          "outlettype": [
            "list"
          ],
          "varname": "MirageDelaySpectrogramL",
          "parameter_enable": 0,
          "ignoreclick": 1,
          "sono": 1,
          "orientation": 0,
          "scroll": 2,
          "logfreq": 0,
          "logamp": 1,
          "monochrome": 1,
          "interval": 40,
          "domain": [
            0,
            22050
          ],
          "range": [
            0,
            1
          ],
          "bgcolor": [
            0.036,
            0.046,
            0.055,
            1
          ],
          "fgcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "sonomonobgcolor": [
            0.036,
            0.046,
            0.055,
            1
          ],
          "sonomonofgcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "markercolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "annotation": "L channel spectrum over time. Frequency rises from 0 Hz at the bottom to Nyquist at the top. Brightness shows level; DISPLAY selects IN, WET or OUT."
        }
      },
      {
        "box": {
          "id": "nyquist-label-l",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            12,
            32,
            32,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            32,
            32,
            16
          ],
          "text": "NYQ",
          "fontname": "Arial",
          "fontsize": 9,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "channel-label-l",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            12,
            50,
            32,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            50,
            32,
            16
          ],
          "text": "L",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "textjustification": 2,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "frequency-zero-l",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            12,
            68,
            32,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            68,
            32,
            16
          ],
          "text": "0 Hz",
          "fontname": "Arial",
          "fontsize": 9,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "plot-frame-r",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            52,
            92,
            336,
            52
          ],
          "presentation": 1,
          "presentation_rect": [
            52,
            92,
            336,
            52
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
          "id": "spectrogram-r",
          "maxclass": "spectroscope~",
          "numinlets": 2,
          "numoutlets": 1,
          "patching_rect": [
            53,
            93,
            334,
            50
          ],
          "presentation": 1,
          "presentation_rect": [
            53,
            93,
            334,
            50
          ],
          "outlettype": [
            "list"
          ],
          "varname": "MirageDelaySpectrogramR",
          "parameter_enable": 0,
          "ignoreclick": 1,
          "sono": 1,
          "orientation": 0,
          "scroll": 2,
          "logfreq": 0,
          "logamp": 1,
          "monochrome": 1,
          "interval": 40,
          "domain": [
            0,
            22050
          ],
          "range": [
            0,
            1
          ],
          "bgcolor": [
            0.036,
            0.046,
            0.055,
            1
          ],
          "fgcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "sonomonobgcolor": [
            0.036,
            0.046,
            0.055,
            1
          ],
          "sonomonofgcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "markercolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "annotation": "R channel spectrum over time. Frequency rises from 0 Hz at the bottom to Nyquist at the top. Brightness shows level; DISPLAY selects IN, WET or OUT."
        }
      },
      {
        "box": {
          "id": "nyquist-label-r",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            12,
            92,
            32,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            92,
            32,
            16
          ],
          "text": "NYQ",
          "fontname": "Arial",
          "fontsize": 9,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "channel-label-r",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            12,
            110,
            32,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            110,
            32,
            16
          ],
          "text": "R",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "textjustification": 2,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "frequency-zero-r",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            12,
            128,
            32,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            128,
            32,
            16
          ],
          "text": "0 Hz",
          "fontname": "Arial",
          "fontsize": 9,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "axis-caption",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            52,
            148,
            240,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            52,
            148,
            240,
            16
          ],
          "text": "STEREO L / R · LINEAR 0–NYQUIST",
          "fontname": "Arial",
          "fontsize": 9,
          "textcolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "time-caption",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            324,
            148,
            64,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            324,
            148,
            64,
            16
          ],
          "text": "TIME →",
          "fontname": "Arial",
          "fontsize": 9,
          "textcolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "textjustification": 2,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "control-divider-0",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            404,
            12,
            1,
            145
          ],
          "presentation": 1,
          "presentation_rect": [
            404,
            12,
            1,
            145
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
          "id": "control-divider-1",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            592,
            12,
            1,
            145
          ],
          "presentation": 1,
          "presentation_rect": [
            592,
            12,
            1,
            145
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
          "id": "control-divider-2",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            836,
            12,
            1,
            145
          ],
          "presentation": 1,
          "presentation_rect": [
            836,
            12,
            1,
            145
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
          "id": "spectral-title",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            420,
            8,
            156,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            420,
            8,
            156,
            16
          ],
          "text": "SPECTRAL MIRROR",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "divisions-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            420,
            28,
            72,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            420,
            28,
            72,
            16
          ],
          "text": "N",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "divisions",
          "maxclass": "live.menu",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            420,
            48,
            72,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            420,
            48,
            72,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayDivisions",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                2
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Divisions",
              "parameter_shortname": "N",
              "parameter_mmin": 0,
              "parameter_mmax": 6,
              "parameter_type": 2,
              "parameter_enum": [
                "1",
                "2",
                "4",
                "8",
                "16",
                "32",
                "64"
              ]
            }
          },
          "fontsize": 11,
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
          "annotation": "N=1 reverses the whole spectrum. N≥2 compresses it into N equal bands, alternating forward and reversed copies. Mirage is applied once; feedback repeats preserve the transformed sound."
        }
      },
      {
        "box": {
          "id": "size-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            500,
            28,
            76,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            500,
            28,
            76,
            16
          ],
          "text": "FFT SIZE",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "size",
          "maxclass": "live.menu",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            500,
            48,
            76,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            500,
            48,
            76,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelaySize",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "FFT Size",
              "parameter_shortname": "FFT Size",
              "parameter_mmin": 0,
              "parameter_mmax": 3,
              "parameter_type": 2,
              "parameter_enum": [
                "1024",
                "2048",
                "4096",
                "8192"
              ]
            }
          },
          "fontsize": 11,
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
          "annotation": "FFT length in samples. Larger sizes give finer frequency detail and more time smearing, and raise the minimum delay time. Can be changed during playback; the dry path remains direct."
        }
      },
      {
        "box": {
          "id": "display-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            420,
            80,
            72,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            420,
            80,
            72,
            16
          ],
          "text": "DISPLAY",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "display",
          "maxclass": "live.menu",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            420,
            100,
            72,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            420,
            100,
            72,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayDisplay",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Display",
              "parameter_shortname": "Display",
              "parameter_mmin": 0,
              "parameter_mmax": 2,
              "parameter_type": 2,
              "parameter_enum": [
                "IN",
                "WET",
                "OUT"
              ]
            }
          },
          "fontsize": 11,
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
          "annotation": "Show the input, delayed wet signal, or mixed output in the spectrogram. Does not change the sound."
        }
      },
      {
        "box": {
          "id": "reverse-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            500,
            80,
            76,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            500,
            80,
            76,
            16
          ],
          "text": "REVERSE",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "reverse",
          "maxclass": "live.text",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            500,
            100,
            76,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            500,
            100,
            76,
            24
          ],
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayReverse",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Reverse",
              "parameter_shortname": "Reverse",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_type": 2,
              "parameter_enum": [
                "OFF",
                "ON"
              ]
            }
          },
          "mode": 1,
          "outputmode": 0,
          "text": "OFF",
          "texton": "ON",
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
          "annotation": "Reverse incoming audio once in overlapping grains whose length follows the delay time. Feedback repeats keep this direction. With reverse enabled, ACTUAL describes the grain-center delay; reversed attacks spread around this time."
        }
      },
      {
        "box": {
          "id": "delay-title",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            608,
            8,
            212,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            608,
            8,
            212,
            16
          ],
          "text": "DELAY TIME",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "mode-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            608,
            28,
            76,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            608,
            28,
            76,
            16
          ],
          "text": "MODE",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "mode",
          "maxclass": "live.menu",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            608,
            48,
            76,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            608,
            48,
            76,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayMode",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Time Mode",
              "parameter_shortname": "Mode",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_type": 2,
              "parameter_enum": [
                "MS",
                "SYNC"
              ]
            }
          },
          "fontsize": 11,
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
          "annotation": "MS uses the TIME value. SYNC follows Live's tempo using NOTE and FEEL. ACTUAL shows the effective delay time."
        }
      },
      {
        "box": {
          "id": "delay-time-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            692,
            28,
            128,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            692,
            28,
            128,
            16
          ],
          "text": "TIME",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "time",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            692,
            48,
            128,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            692,
            48,
            128,
            24
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayTime",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                250
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Delay Time",
              "parameter_shortname": "Time",
              "parameter_mmin": 1,
              "parameter_mmax": 8000,
              "parameter_type": 0,
              "parameter_unitstyle": 2
            }
          },
          "appearance": 0,
          "fontsize": 11,
          "valuepopup": 0,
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
          "activetricolor": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "activetricolor2": [
            0.22,
            0.88,
            0.89,
            1
          ],
          "annotation": "Delay time in milliseconds when MODE is MS. ACTUAL shows the effective time, including the minimum needed by the selected FFT size. The dry signal stays direct."
        }
      },
      {
        "box": {
          "id": "note-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            608,
            80,
            76,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            608,
            80,
            76,
            16
          ],
          "text": "NOTE",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "note",
          "maxclass": "live.menu",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            608,
            100,
            76,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            608,
            100,
            76,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayNote",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                3
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Sync Note",
              "parameter_shortname": "Note",
              "parameter_mmin": 0,
              "parameter_mmax": 5,
              "parameter_type": 2,
              "parameter_enum": [
                "1/32",
                "1/16",
                "1/8",
                "1/4",
                "1/2",
                "1/1"
              ]
            }
          },
          "fontsize": 11,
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
          "annotation": "Delay note length when MODE is SYNC. Follows Live's current tempo. Times shorter than the FFT minimum or longer than 8 seconds are limited; see ACTUAL."
        }
      },
      {
        "box": {
          "id": "feel-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            692,
            80,
            128,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            692,
            80,
            128,
            16
          ],
          "text": "FEEL",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "feel",
          "maxclass": "live.menu",
          "numinlets": 1,
          "numoutlets": 3,
          "patching_rect": [
            692,
            100,
            128,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            692,
            100,
            128,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayFeel",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Sync Feel",
              "parameter_shortname": "Feel",
              "parameter_mmin": 0,
              "parameter_mmax": 2,
              "parameter_type": 2,
              "parameter_enum": [
                "STRAIGHT",
                "DOTTED",
                "TRIPLET"
              ]
            }
          },
          "fontsize": 11,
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
          "annotation": "STRAIGHT uses the selected note length, DOTTED multiplies it by 1.5, and TRIPLET by 2/3. Used in SYNC mode."
        }
      },
      {
        "box": {
          "id": "actual-divider",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            608,
            132,
            212,
            1
          ],
          "presentation": 1,
          "presentation_rect": [
            608,
            132,
            212,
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
          "id": "actual-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            608,
            140,
            76,
            20
          ],
          "presentation": 1,
          "presentation_rect": [
            608,
            140,
            76,
            20
          ],
          "text": "ACTUAL",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "actual-time",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            692,
            140,
            128,
            20
          ],
          "presentation": 1,
          "presentation_rect": [
            692,
            140,
            128,
            20
          ],
          "text": "250.0 ms",
          "fontname": "Arial",
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1,
          "annotation": "Effective delay time and repeat interval after the FFT minimum and maximum delay limits. In reverse mode the first echo uses the center of the reversed grains, rather than an exact attack time."
        }
      },
      {
        "box": {
          "id": "output-title",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            852,
            8,
            186,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            852,
            8,
            186,
            16
          ],
          "text": "REPEATS / OUTPUT",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "textjustification": 0,
          "ignoreclick": 1,
          "fontface": 1
        }
      },
      {
        "box": {
          "id": "feedback-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            852,
            28,
            88,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            852,
            28,
            88,
            16
          ],
          "text": "FEEDBACK",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "feedback",
          "maxclass": "live.dial",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            864,
            48,
            64,
            62
          ],
          "presentation": 1,
          "presentation_rect": [
            864,
            48,
            64,
            62
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayFeedback",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                50
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Feedback",
              "parameter_shortname": "Feedback",
              "parameter_mmin": 0,
              "parameter_mmax": 95,
              "parameter_type": 0,
              "parameter_unitstyle": 5
            }
          },
          "appearance": 3,
          "shownumber": 1,
          "showname": 0,
          "valuepopup": 0,
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Amount of wet signal returned to the repeating delay. Repeats preserve the first echo's spectral character and playback direction, and decay at the selected gain. Maximum 95%."
        }
      },
      {
        "box": {
          "id": "feedback-caption",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            852,
            116,
            88,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            852,
            116,
            88,
            16
          ],
          "text": "REPEATS",
          "fontname": "Arial",
          "fontsize": 9,
          "textcolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "mix-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            948,
            28,
            88,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            948,
            28,
            88,
            16
          ],
          "text": "DRY / WET",
          "fontname": "Arial",
          "fontsize": 10,
          "textcolor": [
            0.59,
            0.67,
            0.7,
            1
          ],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "mix",
          "maxclass": "live.dial",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            960,
            48,
            64,
            62
          ],
          "presentation": 1,
          "presentation_rect": [
            960,
            48,
            64,
            62
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDelayMix",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                50
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Dry Wet",
              "parameter_shortname": "Dry/Wet",
              "parameter_mmin": 0,
              "parameter_mmax": 100,
              "parameter_type": 0,
              "parameter_unitstyle": 5
            }
          },
          "appearance": 3,
          "shownumber": 1,
          "showname": 0,
          "valuepopup": 0,
          "fontsize": 11,
          "textcolor": [
            0.83,
            0.88,
            0.9,
            1
          ],
          "annotation": "Mix direct input with the delayed wet signal. 0% is dry only; 100% is wet only. The dry path has no added FFT delay."
        }
      },
      {
        "box": {
          "id": "mix-caption",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            948,
            116,
            88,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            948,
            116,
            88,
            16
          ],
          "text": "DIRECT DRY",
          "fontname": "Arial",
          "fontsize": 9,
          "textcolor": [
            0.47,
            0.56,
            0.59,
            1
          ],
          "textjustification": 1,
          "ignoreclick": 1
        }
      },
      {
        "box": {
          "id": "audio-in",
          "maxclass": "newobj",
          "text": "plugin~",
          "patching_rect": [
            30,
            230,
            80,
            22
          ],
          "numinlets": 0,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "audio-out",
          "maxclass": "newobj",
          "text": "plugout~",
          "patching_rect": [
            1000,
            890,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 0
        }
      },
      {
        "box": {
          "id": "mixer",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.delay.mix",
          "patching_rect": [
            650,
            790,
            150,
            22
          ],
          "numinlets": 12,
          "numoutlets": 6
        }
      },
      {
        "box": {
          "id": "repeat-time",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.delay.repeat-time",
          "patching_rect": [
            30,
            840,
            198,
            22
          ],
          "numinlets": 5,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "buffer-0",
          "maxclass": "newobj",
          "text": "tapin~ 16000.",
          "patching_rect": [
            30,
            315,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "repeat-buffer-0",
          "maxclass": "newobj",
          "text": "tapin~ 16000.",
          "patching_rect": [
            470,
            275,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "repeat-read-0",
          "maxclass": "newobj",
          "text": "tapout~ 250.",
          "patching_rect": [
            470,
            315,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "display-select-0",
          "maxclass": "newobj",
          "text": "selector~ 3 2",
          "patching_rect": [
            600,
            860,
            80,
            22
          ],
          "numinlets": 4,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "buffer-1",
          "maxclass": "newobj",
          "text": "tapin~ 16000.",
          "patching_rect": [
            230,
            315,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "repeat-buffer-1",
          "maxclass": "newobj",
          "text": "tapin~ 16000.",
          "patching_rect": [
            720,
            275,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "repeat-read-1",
          "maxclass": "newobj",
          "text": "tapout~ 250.",
          "patching_rect": [
            720,
            315,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "display-select-1",
          "maxclass": "newobj",
          "text": "selector~ 3 2",
          "patching_rect": [
            920,
            860,
            80,
            22
          ],
          "numinlets": 4,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "taps-1024",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.delay.taps",
          "patching_rect": [
            20,
            390,
            156,
            22
          ],
          "numinlets": 4,
          "numoutlets": 7
        }
      },
      {
        "box": {
          "id": "fft-length-1024",
          "maxclass": "newobj",
          "text": "sig~ 1024",
          "patching_rect": [
            20,
            350,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "engine-1024",
          "maxclass": "newobj",
          "text": "pfft~ fft.mirage.spectral 1024 4 0 1 args 1024",
          "patching_rect": [
            20,
            730,
            276,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "read-1024-0",
          "maxclass": "newobj",
          "text": "tapout~ 200. 200. 200.",
          "patching_rect": [
            20,
            445,
            132,
            22
          ],
          "numinlets": 3,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "head-1024-0-0",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            20,
            485,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-1024-0-1",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            20,
            520,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-1024-0-2",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            20,
            555,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-sum-1024-0",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            20,
            605,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-sum-1024-0",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            20,
            645,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-1024-1",
          "maxclass": "newobj",
          "text": "tapout~ 200. 200. 200.",
          "patching_rect": [
            180,
            445,
            132,
            22
          ],
          "numinlets": 3,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "head-1024-1-0",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            180,
            485,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-1024-1-1",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            180,
            520,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-1024-1-2",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            180,
            555,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-sum-1024-1",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            180,
            605,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-sum-1024-1",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            180,
            645,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "taps-2048",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.delay.taps",
          "patching_rect": [
            360,
            390,
            156,
            22
          ],
          "numinlets": 4,
          "numoutlets": 7
        }
      },
      {
        "box": {
          "id": "fft-length-2048",
          "maxclass": "newobj",
          "text": "sig~ 2048",
          "patching_rect": [
            360,
            350,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "engine-2048",
          "maxclass": "newobj",
          "text": "pfft~ fft.mirage.spectral 2048 4 0 1 args 2048",
          "patching_rect": [
            360,
            730,
            276,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "read-2048-0",
          "maxclass": "newobj",
          "text": "tapout~ 200. 200. 200.",
          "patching_rect": [
            360,
            445,
            132,
            22
          ],
          "numinlets": 3,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "head-2048-0-0",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            360,
            485,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-2048-0-1",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            360,
            520,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-2048-0-2",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            360,
            555,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-sum-2048-0",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            360,
            605,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-sum-2048-0",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            360,
            645,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-2048-1",
          "maxclass": "newobj",
          "text": "tapout~ 200. 200. 200.",
          "patching_rect": [
            520,
            445,
            132,
            22
          ],
          "numinlets": 3,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "head-2048-1-0",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            520,
            485,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-2048-1-1",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            520,
            520,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-2048-1-2",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            520,
            555,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-sum-2048-1",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            520,
            605,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-sum-2048-1",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            520,
            645,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "taps-4096",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.delay.taps",
          "patching_rect": [
            700,
            390,
            156,
            22
          ],
          "numinlets": 4,
          "numoutlets": 7
        }
      },
      {
        "box": {
          "id": "fft-length-4096",
          "maxclass": "newobj",
          "text": "sig~ 4096",
          "patching_rect": [
            700,
            350,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "engine-4096",
          "maxclass": "newobj",
          "text": "pfft~ fft.mirage.spectral 4096 4 0 1 args 4096",
          "patching_rect": [
            700,
            730,
            276,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "read-4096-0",
          "maxclass": "newobj",
          "text": "tapout~ 200. 200. 200.",
          "patching_rect": [
            700,
            445,
            132,
            22
          ],
          "numinlets": 3,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "head-4096-0-0",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            700,
            485,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-4096-0-1",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            700,
            520,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-4096-0-2",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            700,
            555,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-sum-4096-0",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            700,
            605,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-sum-4096-0",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            700,
            645,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-4096-1",
          "maxclass": "newobj",
          "text": "tapout~ 200. 200. 200.",
          "patching_rect": [
            860,
            445,
            132,
            22
          ],
          "numinlets": 3,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "head-4096-1-0",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            860,
            485,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-4096-1-1",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            860,
            520,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-4096-1-2",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            860,
            555,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-sum-4096-1",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            860,
            605,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-sum-4096-1",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            860,
            645,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "taps-8192",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.delay.taps",
          "patching_rect": [
            1040,
            390,
            156,
            22
          ],
          "numinlets": 4,
          "numoutlets": 7
        }
      },
      {
        "box": {
          "id": "fft-length-8192",
          "maxclass": "newobj",
          "text": "sig~ 8192",
          "patching_rect": [
            1040,
            350,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "engine-8192",
          "maxclass": "newobj",
          "text": "pfft~ fft.mirage.spectral 8192 4 0 1 args 8192",
          "patching_rect": [
            1040,
            730,
            276,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "read-8192-0",
          "maxclass": "newobj",
          "text": "tapout~ 200. 200. 200.",
          "patching_rect": [
            1040,
            445,
            132,
            22
          ],
          "numinlets": 3,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "head-8192-0-0",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            1040,
            485,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-8192-0-1",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            1040,
            520,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-8192-0-2",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            1040,
            555,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-sum-8192-0",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            1040,
            605,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-sum-8192-0",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            1040,
            645,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-8192-1",
          "maxclass": "newobj",
          "text": "tapout~ 200. 200. 200.",
          "patching_rect": [
            1200,
            445,
            132,
            22
          ],
          "numinlets": 3,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "head-8192-1-0",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            1200,
            485,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-8192-1-1",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            1200,
            520,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "head-8192-1-2",
          "maxclass": "newobj",
          "text": "*~",
          "patching_rect": [
            1200,
            555,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-sum-8192-1",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            1200,
            605,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "read-sum-8192-1",
          "maxclass": "newobj",
          "text": "+~",
          "patching_rect": [
            1200,
            645,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "n-map",
          "maxclass": "newobj",
          "text": "expr pow(2\\, $i1)",
          "patching_rect": [
            20,
            950,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "n-message",
          "maxclass": "newobj",
          "text": "prepend divisions",
          "patching_rect": [
            190,
            950,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "size-message",
          "maxclass": "newobj",
          "text": "prepend engine",
          "patching_rect": [
            370,
            950,
            84,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "size-signal",
          "maxclass": "newobj",
          "text": "sig~ 1",
          "patching_rect": [
            540,
            950,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "reverse-signal",
          "maxclass": "newobj",
          "text": "sig~ 0",
          "patching_rect": [
            660,
            950,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "mix-scale",
          "maxclass": "newobj",
          "text": "/ 100.",
          "patching_rect": [
            840,
            950,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "mix-message",
          "maxclass": "newobj",
          "text": "prepend wet",
          "patching_rect": [
            970,
            950,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "feedback-scale",
          "maxclass": "newobj",
          "text": "/ 100.",
          "patching_rect": [
            840,
            990,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "feedback-message",
          "maxclass": "newobj",
          "text": "prepend feedback",
          "patching_rect": [
            970,
            990,
            96,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "display-index",
          "maxclass": "newobj",
          "text": "+ 1",
          "patching_rect": [
            1150,
            950,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "host-sync",
          "maxclass": "newobj",
          "text": "plugsync~",
          "patching_rect": [
            20,
            1040,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 9
        }
      },
      {
        "box": {
          "id": "tempo-valid-bit",
          "maxclass": "newobj",
          "text": "& 8",
          "patching_rect": [
            180,
            1040,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "tempo-valid",
          "maxclass": "newobj",
          "text": "!= 0",
          "patching_rect": [
            290,
            1040,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "tempo-positive",
          "maxclass": "newobj",
          "text": "split 1. 1.e+12",
          "patching_rect": [
            410,
            1040,
            90,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "tempo-gate",
          "maxclass": "newobj",
          "text": "gate 1 0",
          "patching_rect": [
            590,
            1040,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "beat-pack",
          "maxclass": "newobj",
          "text": "pak 24000. 48000.",
          "patching_rect": [
            20,
            1090,
            102,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "beat-ms",
          "maxclass": "newobj",
          "text": "expr 1000. * $f1 / max(1.\\, $f2)",
          "patching_rect": [
            240,
            1090,
            192,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "beat-change",
          "maxclass": "newobj",
          "text": "change 0.",
          "patching_rect": [
            640,
            1090,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "timing-pack",
          "maxclass": "newobj",
          "text": "pak 0 250. 3 0 500.",
          "patching_rect": [
            20,
            1140,
            114,
            22
          ],
          "numinlets": 5,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "timing-ms",
          "maxclass": "newobj",
          "text": "expr ($i1 == 0) * $f2 + ($i1 != 0) * $f5 * pow(2.\\, $i3 - 3) * (($i4 == 0) + 1.5 * ($i4 == 1) + (2./3.) * ($i4 == 2))",
          "patching_rect": [
            250,
            1140,
            702,
            22
          ],
          "numinlets": 5,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "time-clip",
          "maxclass": "newobj",
          "text": "clip 1. 8000.",
          "patching_rect": [
            20,
            1190,
            80,
            22
          ],
          "numinlets": 3,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "time-signal",
          "maxclass": "newobj",
          "text": "sig~ 250.",
          "patching_rect": [
            200,
            1190,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "ms-active",
          "maxclass": "newobj",
          "text": "== 0",
          "patching_rect": [
            440,
            1190,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "ms-active-message",
          "maxclass": "newobj",
          "text": "prepend active",
          "patching_rect": [
            550,
            1190,
            84,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "sync-active-message",
          "maxclass": "newobj",
          "text": "prepend active",
          "patching_rect": [
            740,
            1190,
            84,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "actual-snapshot",
          "maxclass": "newobj",
          "text": "snapshot~ 100",
          "patching_rect": [
            950,
            1190,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "actual-format",
          "maxclass": "newobj",
          "text": "sprintf set %.1f ms",
          "patching_rect": [
            1110,
            1190,
            114,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "device-ready",
          "maxclass": "newobj",
          "text": "live.thisdevice",
          "patching_rect": [
            20,
            1260,
            90,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "ready-defer",
          "maxclass": "newobj",
          "text": "deferlow",
          "patching_rect": [
            190,
            1260,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "ready-order",
          "maxclass": "newobj",
          "text": "t b b b",
          "patching_rect": [
            310,
            1260,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "dsp-state",
          "maxclass": "newobj",
          "text": "dspstate~",
          "patching_rect": [
            460,
            1260,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 4
        }
      },
      {
        "box": {
          "id": "nyquist",
          "maxclass": "newobj",
          "text": "* 0.5",
          "patching_rect": [
            620,
            1260,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "domain",
          "maxclass": "newobj",
          "text": "prepend domain 0.",
          "patching_rect": [
            770,
            1260,
            102,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "vector-order",
          "maxclass": "newobj",
          "text": "t i i",
          "patching_rect": [
            1000,
            1260,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "vector-cache",
          "maxclass": "newobj",
          "text": "i 64",
          "patching_rect": [
            1130,
            1260,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "vector-signal",
          "maxclass": "newobj",
          "text": "sig~ 64",
          "patching_rect": [
            1000,
            1310,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "lifecycle",
          "maxclass": "newobj",
          "text": "t b b b b",
          "patching_rect": [
            20,
            1350,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 4
        }
      },
      {
        "box": {
          "id": "reset-buffers",
          "maxclass": "newobj",
          "text": "t b b",
          "patching_rect": [
            190,
            1350,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "lifecycle-clear",
          "maxclass": "message",
          "text": "clear",
          "patching_rect": [
            340,
            1350,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "lifecycle-reset",
          "maxclass": "message",
          "text": "reset",
          "patching_rect": [
            450,
            1350,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "restore-sizes",
          "maxclass": "newobj",
          "text": "t b b b b",
          "patching_rect": [
            590,
            1350,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 4
        }
      },
      {
        "box": {
          "id": "restore-controls",
          "maxclass": "newobj",
          "text": "t b b b b b b b b b b",
          "patching_rect": [
            20,
            1410,
            126,
            22
          ],
          "numinlets": 1,
          "numoutlets": 10
        }
      },
      {
        "box": {
          "id": "restore-reverse",
          "maxclass": "message",
          "text": "outputvalue",
          "patching_rect": [
            220,
            1410,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "restore-size-1024",
          "maxclass": "message",
          "text": "fftsize 1024",
          "patching_rect": [
            380,
            1410,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "restore-size-2048",
          "maxclass": "message",
          "text": "fftsize 2048",
          "patching_rect": [
            600,
            1410,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "restore-size-4096",
          "maxclass": "message",
          "text": "fftsize 4096",
          "patching_rect": [
            820,
            1410,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "restore-size-8192",
          "maxclass": "message",
          "text": "fftsize 8192",
          "patching_rect": [
            1040,
            1410,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "enabled",
          "maxclass": "newobj",
          "text": "sel 1",
          "patching_rect": [
            20,
            1480,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "dsp-started",
          "maxclass": "newobj",
          "text": "sel 1",
          "patching_rect": [
            160,
            1480,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "lifecycle-defer",
          "maxclass": "newobj",
          "text": "deferlow",
          "patching_rect": [
            300,
            1480,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "audio-in",
            0
          ],
          "destination": [
            "buffer-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mixer",
            4
          ],
          "destination": [
            "repeat-buffer-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "repeat-buffer-0",
            0
          ],
          "destination": [
            "repeat-read-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "repeat-time",
            0
          ],
          "destination": [
            "repeat-read-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "repeat-read-0",
            0
          ],
          "destination": [
            "mixer",
            10
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "audio-in",
            0
          ],
          "destination": [
            "mixer",
            8
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mixer",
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
            "audio-in",
            0
          ],
          "destination": [
            "display-select-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mixer",
            2
          ],
          "destination": [
            "display-select-0",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mixer",
            0
          ],
          "destination": [
            "display-select-0",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "display-select-0",
            0
          ],
          "destination": [
            "spectrogram-l",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "audio-in",
            1
          ],
          "destination": [
            "buffer-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mixer",
            5
          ],
          "destination": [
            "repeat-buffer-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "repeat-buffer-1",
            0
          ],
          "destination": [
            "repeat-read-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "repeat-time",
            0
          ],
          "destination": [
            "repeat-read-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "repeat-read-1",
            0
          ],
          "destination": [
            "mixer",
            11
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "audio-in",
            1
          ],
          "destination": [
            "mixer",
            9
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mixer",
            1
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
            "audio-in",
            1
          ],
          "destination": [
            "display-select-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mixer",
            3
          ],
          "destination": [
            "display-select-1",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mixer",
            1
          ],
          "destination": [
            "display-select-1",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "display-select-1",
            0
          ],
          "destination": [
            "spectrogram-r",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-length-1024",
            0
          ],
          "destination": [
            "taps-1024",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            6
          ],
          "destination": [
            "repeat-time",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "buffer-0",
            0
          ],
          "destination": [
            "read-1024-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            0
          ],
          "destination": [
            "read-1024-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-1024-0",
            0
          ],
          "destination": [
            "head-1024-0-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            3
          ],
          "destination": [
            "head-1024-0-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            1
          ],
          "destination": [
            "read-1024-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-1024-0",
            1
          ],
          "destination": [
            "head-1024-0-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            4
          ],
          "destination": [
            "head-1024-0-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            2
          ],
          "destination": [
            "read-1024-0",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-1024-0",
            2
          ],
          "destination": [
            "head-1024-0-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            5
          ],
          "destination": [
            "head-1024-0-2",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-1024-0-1",
            0
          ],
          "destination": [
            "reverse-sum-1024-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-1024-0-2",
            0
          ],
          "destination": [
            "reverse-sum-1024-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-1024-0-0",
            0
          ],
          "destination": [
            "read-sum-1024-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-sum-1024-0",
            0
          ],
          "destination": [
            "read-sum-1024-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-sum-1024-0",
            0
          ],
          "destination": [
            "engine-1024",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine-1024",
            0
          ],
          "destination": [
            "mixer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "buffer-1",
            0
          ],
          "destination": [
            "read-1024-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            0
          ],
          "destination": [
            "read-1024-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-1024-1",
            0
          ],
          "destination": [
            "head-1024-1-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            3
          ],
          "destination": [
            "head-1024-1-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            1
          ],
          "destination": [
            "read-1024-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-1024-1",
            1
          ],
          "destination": [
            "head-1024-1-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            4
          ],
          "destination": [
            "head-1024-1-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            2
          ],
          "destination": [
            "read-1024-1",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-1024-1",
            2
          ],
          "destination": [
            "head-1024-1-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-1024",
            5
          ],
          "destination": [
            "head-1024-1-2",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-1024-1-1",
            0
          ],
          "destination": [
            "reverse-sum-1024-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-1024-1-2",
            0
          ],
          "destination": [
            "reverse-sum-1024-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-1024-1-0",
            0
          ],
          "destination": [
            "read-sum-1024-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-sum-1024-1",
            0
          ],
          "destination": [
            "read-sum-1024-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-sum-1024-1",
            0
          ],
          "destination": [
            "engine-1024",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine-1024",
            1
          ],
          "destination": [
            "mixer",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-length-2048",
            0
          ],
          "destination": [
            "taps-2048",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            6
          ],
          "destination": [
            "repeat-time",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "buffer-0",
            0
          ],
          "destination": [
            "read-2048-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            0
          ],
          "destination": [
            "read-2048-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-2048-0",
            0
          ],
          "destination": [
            "head-2048-0-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            3
          ],
          "destination": [
            "head-2048-0-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            1
          ],
          "destination": [
            "read-2048-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-2048-0",
            1
          ],
          "destination": [
            "head-2048-0-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            4
          ],
          "destination": [
            "head-2048-0-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            2
          ],
          "destination": [
            "read-2048-0",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-2048-0",
            2
          ],
          "destination": [
            "head-2048-0-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            5
          ],
          "destination": [
            "head-2048-0-2",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-2048-0-1",
            0
          ],
          "destination": [
            "reverse-sum-2048-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-2048-0-2",
            0
          ],
          "destination": [
            "reverse-sum-2048-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-2048-0-0",
            0
          ],
          "destination": [
            "read-sum-2048-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-sum-2048-0",
            0
          ],
          "destination": [
            "read-sum-2048-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-sum-2048-0",
            0
          ],
          "destination": [
            "engine-2048",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine-2048",
            0
          ],
          "destination": [
            "mixer",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "buffer-1",
            0
          ],
          "destination": [
            "read-2048-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            0
          ],
          "destination": [
            "read-2048-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-2048-1",
            0
          ],
          "destination": [
            "head-2048-1-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            3
          ],
          "destination": [
            "head-2048-1-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            1
          ],
          "destination": [
            "read-2048-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-2048-1",
            1
          ],
          "destination": [
            "head-2048-1-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            4
          ],
          "destination": [
            "head-2048-1-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            2
          ],
          "destination": [
            "read-2048-1",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-2048-1",
            2
          ],
          "destination": [
            "head-2048-1-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-2048",
            5
          ],
          "destination": [
            "head-2048-1-2",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-2048-1-1",
            0
          ],
          "destination": [
            "reverse-sum-2048-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-2048-1-2",
            0
          ],
          "destination": [
            "reverse-sum-2048-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-2048-1-0",
            0
          ],
          "destination": [
            "read-sum-2048-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-sum-2048-1",
            0
          ],
          "destination": [
            "read-sum-2048-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-sum-2048-1",
            0
          ],
          "destination": [
            "engine-2048",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine-2048",
            1
          ],
          "destination": [
            "mixer",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-length-4096",
            0
          ],
          "destination": [
            "taps-4096",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            6
          ],
          "destination": [
            "repeat-time",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "buffer-0",
            0
          ],
          "destination": [
            "read-4096-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            0
          ],
          "destination": [
            "read-4096-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-4096-0",
            0
          ],
          "destination": [
            "head-4096-0-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            3
          ],
          "destination": [
            "head-4096-0-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            1
          ],
          "destination": [
            "read-4096-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-4096-0",
            1
          ],
          "destination": [
            "head-4096-0-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            4
          ],
          "destination": [
            "head-4096-0-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            2
          ],
          "destination": [
            "read-4096-0",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-4096-0",
            2
          ],
          "destination": [
            "head-4096-0-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            5
          ],
          "destination": [
            "head-4096-0-2",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-4096-0-1",
            0
          ],
          "destination": [
            "reverse-sum-4096-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-4096-0-2",
            0
          ],
          "destination": [
            "reverse-sum-4096-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-4096-0-0",
            0
          ],
          "destination": [
            "read-sum-4096-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-sum-4096-0",
            0
          ],
          "destination": [
            "read-sum-4096-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-sum-4096-0",
            0
          ],
          "destination": [
            "engine-4096",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine-4096",
            0
          ],
          "destination": [
            "mixer",
            4
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "buffer-1",
            0
          ],
          "destination": [
            "read-4096-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            0
          ],
          "destination": [
            "read-4096-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-4096-1",
            0
          ],
          "destination": [
            "head-4096-1-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            3
          ],
          "destination": [
            "head-4096-1-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            1
          ],
          "destination": [
            "read-4096-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-4096-1",
            1
          ],
          "destination": [
            "head-4096-1-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            4
          ],
          "destination": [
            "head-4096-1-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            2
          ],
          "destination": [
            "read-4096-1",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-4096-1",
            2
          ],
          "destination": [
            "head-4096-1-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-4096",
            5
          ],
          "destination": [
            "head-4096-1-2",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-4096-1-1",
            0
          ],
          "destination": [
            "reverse-sum-4096-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-4096-1-2",
            0
          ],
          "destination": [
            "reverse-sum-4096-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-4096-1-0",
            0
          ],
          "destination": [
            "read-sum-4096-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-sum-4096-1",
            0
          ],
          "destination": [
            "read-sum-4096-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-sum-4096-1",
            0
          ],
          "destination": [
            "engine-4096",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine-4096",
            1
          ],
          "destination": [
            "mixer",
            5
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-length-8192",
            0
          ],
          "destination": [
            "taps-8192",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            6
          ],
          "destination": [
            "repeat-time",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "buffer-0",
            0
          ],
          "destination": [
            "read-8192-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            0
          ],
          "destination": [
            "read-8192-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-8192-0",
            0
          ],
          "destination": [
            "head-8192-0-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            3
          ],
          "destination": [
            "head-8192-0-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            1
          ],
          "destination": [
            "read-8192-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-8192-0",
            1
          ],
          "destination": [
            "head-8192-0-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            4
          ],
          "destination": [
            "head-8192-0-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            2
          ],
          "destination": [
            "read-8192-0",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-8192-0",
            2
          ],
          "destination": [
            "head-8192-0-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            5
          ],
          "destination": [
            "head-8192-0-2",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-8192-0-1",
            0
          ],
          "destination": [
            "reverse-sum-8192-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-8192-0-2",
            0
          ],
          "destination": [
            "reverse-sum-8192-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-8192-0-0",
            0
          ],
          "destination": [
            "read-sum-8192-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-sum-8192-0",
            0
          ],
          "destination": [
            "read-sum-8192-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-sum-8192-0",
            0
          ],
          "destination": [
            "engine-8192",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine-8192",
            0
          ],
          "destination": [
            "mixer",
            6
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "buffer-1",
            0
          ],
          "destination": [
            "read-8192-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            0
          ],
          "destination": [
            "read-8192-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-8192-1",
            0
          ],
          "destination": [
            "head-8192-1-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            3
          ],
          "destination": [
            "head-8192-1-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            1
          ],
          "destination": [
            "read-8192-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-8192-1",
            1
          ],
          "destination": [
            "head-8192-1-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            4
          ],
          "destination": [
            "head-8192-1-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            2
          ],
          "destination": [
            "read-8192-1",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-8192-1",
            2
          ],
          "destination": [
            "head-8192-1-2",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "taps-8192",
            5
          ],
          "destination": [
            "head-8192-1-2",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-8192-1-1",
            0
          ],
          "destination": [
            "reverse-sum-8192-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-8192-1-2",
            0
          ],
          "destination": [
            "reverse-sum-8192-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "head-8192-1-0",
            0
          ],
          "destination": [
            "read-sum-8192-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-sum-8192-1",
            0
          ],
          "destination": [
            "read-sum-8192-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "read-sum-8192-1",
            0
          ],
          "destination": [
            "engine-8192",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "engine-8192",
            1
          ],
          "destination": [
            "mixer",
            7
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "divisions",
            0
          ],
          "destination": [
            "n-map",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "n-map",
            0
          ],
          "destination": [
            "n-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "size",
            0
          ],
          "destination": [
            "size-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "size-message",
            0
          ],
          "destination": [
            "mixer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "size",
            0
          ],
          "destination": [
            "size-signal",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "size-signal",
            0
          ],
          "destination": [
            "repeat-time",
            4
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reverse",
            0
          ],
          "destination": [
            "reverse-signal",
            0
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
            "mix-scale",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-scale",
            0
          ],
          "destination": [
            "mix-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mix-message",
            0
          ],
          "destination": [
            "mixer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "feedback",
            0
          ],
          "destination": [
            "feedback-scale",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "feedback-scale",
            0
          ],
          "destination": [
            "feedback-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "feedback-message",
            0
          ],
          "destination": [
            "mixer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "display",
            0
          ],
          "destination": [
            "display-index",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "display-index",
            0
          ],
          "destination": [
            "display-select-0",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "display-index",
            0
          ],
          "destination": [
            "display-select-1",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "host-sync",
            8
          ],
          "destination": [
            "tempo-valid-bit",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tempo-valid-bit",
            0
          ],
          "destination": [
            "tempo-valid",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tempo-valid",
            0
          ],
          "destination": [
            "tempo-gate",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "host-sync",
            5
          ],
          "destination": [
            "tempo-positive",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tempo-positive",
            0
          ],
          "destination": [
            "tempo-gate",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "tempo-gate",
            0
          ],
          "destination": [
            "beat-pack",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "beat-pack",
            0
          ],
          "destination": [
            "beat-ms",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "beat-ms",
            0
          ],
          "destination": [
            "beat-change",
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
            "timing-pack",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "time",
            0
          ],
          "destination": [
            "timing-pack",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "note",
            0
          ],
          "destination": [
            "timing-pack",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "feel",
            0
          ],
          "destination": [
            "timing-pack",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "beat-change",
            0
          ],
          "destination": [
            "timing-pack",
            4
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "timing-pack",
            0
          ],
          "destination": [
            "timing-ms",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "timing-ms",
            0
          ],
          "destination": [
            "time-clip",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "time-clip",
            0
          ],
          "destination": [
            "time-signal",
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
            "ms-active",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ms-active",
            0
          ],
          "destination": [
            "ms-active-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ms-active-message",
            0
          ],
          "destination": [
            "time",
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
            "sync-active-message",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sync-active-message",
            0
          ],
          "destination": [
            "note",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "sync-active-message",
            0
          ],
          "destination": [
            "feel",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "repeat-time",
            0
          ],
          "destination": [
            "actual-snapshot",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "actual-snapshot",
            0
          ],
          "destination": [
            "actual-format",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "actual-format",
            0
          ],
          "destination": [
            "actual-time",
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
            "ready-order",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ready-order",
            2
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
            "ready-order",
            1
          ],
          "destination": [
            "host-sync",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ready-order",
            0
          ],
          "destination": [
            "lifecycle",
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
            "nyquist",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "nyquist",
            0
          ],
          "destination": [
            "domain",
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
            "beat-pack",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "domain",
            0
          ],
          "destination": [
            "spectrogram-l",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "domain",
            0
          ],
          "destination": [
            "spectrogram-r",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "dsp-state",
            2
          ],
          "destination": [
            "vector-order",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "vector-order",
            1
          ],
          "destination": [
            "vector-cache",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "vector-order",
            0
          ],
          "destination": [
            "vector-signal",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "vector-cache",
            0
          ],
          "destination": [
            "vector-signal",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle",
            3
          ],
          "destination": [
            "reset-buffers",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle",
            2
          ],
          "destination": [
            "restore-sizes",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle",
            1
          ],
          "destination": [
            "vector-cache",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle",
            0
          ],
          "destination": [
            "restore-controls",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reset-buffers",
            1
          ],
          "destination": [
            "lifecycle-clear",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "reset-buffers",
            0
          ],
          "destination": [
            "lifecycle-reset",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-controls",
            9
          ],
          "destination": [
            "divisions",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-controls",
            8
          ],
          "destination": [
            "size",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-controls",
            7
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
            "restore-controls",
            6
          ],
          "destination": [
            "time",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-controls",
            5
          ],
          "destination": [
            "note",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-controls",
            4
          ],
          "destination": [
            "feel",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-controls",
            3
          ],
          "destination": [
            "restore-reverse",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-controls",
            2
          ],
          "destination": [
            "feedback",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-controls",
            1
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
            "restore-controls",
            0
          ],
          "destination": [
            "display",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-reverse",
            0
          ],
          "destination": [
            "reverse",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "n-message",
            0
          ],
          "destination": [
            "engine-1024",
            2
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "time-signal",
            0
          ],
          "destination": [
            "taps-1024",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-signal",
            0
          ],
          "destination": [
            "taps-1024",
            1
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "vector-signal",
            0
          ],
          "destination": [
            "taps-1024",
            2
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "engine-1024",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "engine-1024",
            2
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "taps-1024",
            0
          ],
          "order": 4
        }
      },
      {
        "patchline": {
          "source": [
            "restore-sizes",
            3
          ],
          "destination": [
            "restore-size-1024",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-size-1024",
            0
          ],
          "destination": [
            "engine-1024",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "n-message",
            0
          ],
          "destination": [
            "engine-2048",
            2
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "time-signal",
            0
          ],
          "destination": [
            "taps-2048",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-signal",
            0
          ],
          "destination": [
            "taps-2048",
            1
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "vector-signal",
            0
          ],
          "destination": [
            "taps-2048",
            2
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "engine-2048",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "engine-2048",
            2
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "taps-2048",
            0
          ],
          "order": 5
        }
      },
      {
        "patchline": {
          "source": [
            "restore-sizes",
            2
          ],
          "destination": [
            "restore-size-2048",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-size-2048",
            0
          ],
          "destination": [
            "engine-2048",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "n-message",
            0
          ],
          "destination": [
            "engine-4096",
            2
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "time-signal",
            0
          ],
          "destination": [
            "taps-4096",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-signal",
            0
          ],
          "destination": [
            "taps-4096",
            1
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "vector-signal",
            0
          ],
          "destination": [
            "taps-4096",
            2
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "engine-4096",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "engine-4096",
            2
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "taps-4096",
            0
          ],
          "order": 6
        }
      },
      {
        "patchline": {
          "source": [
            "restore-sizes",
            1
          ],
          "destination": [
            "restore-size-4096",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-size-4096",
            0
          ],
          "destination": [
            "engine-4096",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "n-message",
            0
          ],
          "destination": [
            "engine-8192",
            2
          ],
          "order": 3
        }
      },
      {
        "patchline": {
          "source": [
            "time-signal",
            0
          ],
          "destination": [
            "taps-8192",
            0
          ],
          "order": 3
        }
      },
      {
        "patchline": {
          "source": [
            "reverse-signal",
            0
          ],
          "destination": [
            "taps-8192",
            1
          ],
          "order": 3
        }
      },
      {
        "patchline": {
          "source": [
            "vector-signal",
            0
          ],
          "destination": [
            "taps-8192",
            2
          ],
          "order": 3
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "engine-8192",
            0
          ],
          "order": 3
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "engine-8192",
            2
          ],
          "order": 3
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "taps-8192",
            0
          ],
          "order": 7
        }
      },
      {
        "patchline": {
          "source": [
            "restore-sizes",
            0
          ],
          "destination": [
            "restore-size-8192",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "restore-size-8192",
            0
          ],
          "destination": [
            "engine-8192",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "mixer",
            0
          ],
          "order": 8
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-reset",
            0
          ],
          "destination": [
            "repeat-time",
            0
          ],
          "order": 9
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "buffer-0",
            0
          ],
          "order": 4
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "buffer-1",
            0
          ],
          "order": 5
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "repeat-buffer-0",
            0
          ],
          "order": 6
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "repeat-buffer-1",
            0
          ],
          "order": 7
        }
      },
      {
        "patchline": {
          "source": [
            "device-ready",
            1
          ],
          "destination": [
            "enabled",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "dsp-state",
            0
          ],
          "destination": [
            "dsp-started",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "enabled",
            0
          ],
          "destination": [
            "lifecycle-defer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "dsp-started",
            0
          ],
          "destination": [
            "lifecycle-defer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-defer",
            0
          ],
          "destination": [
            "lifecycle",
            0
          ]
        }
      }
    ],
    "openinpresentation": 1,
    "devicewidth": 1050,
    "latency": 0,
    "bgcolor": [
      0.055,
      0.066,
      0.075,
      1
    ],
    "description": "Stereo delay with one-time FFT Mirage and reverse processing, followed by plain repeats",
    "digest": "Direct dry path; spectral echoes with millisecond or Live tempo timing",
    "tags": "FFT Mirage Delay reverse spectral audio effect",
    "project": {
      "name": "FFT Mirage Delay",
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
      "amxdtype": 1633771873,
      "readonly": 0,
      "devpathtype": 0,
      "devpath": ".",
      "sortmode": 0,
      "viewmode": 0,
      "includepackages": 1
    },
    "parameters": {
      "divisions": [
        "Divisions",
        "N",
        0
      ],
      "size": [
        "FFT Size",
        "FFT Size",
        0
      ],
      "display": [
        "Display",
        "Display",
        0
      ],
      "reverse": [
        "Reverse",
        "Reverse",
        0
      ],
      "mode": [
        "Time Mode",
        "Mode",
        0
      ],
      "time": [
        "Delay Time",
        "Time",
        0
      ],
      "note": [
        "Sync Note",
        "Note",
        0
      ],
      "feel": [
        "Sync Feel",
        "Feel",
        0
      ],
      "feedback": [
        "Feedback",
        "Feedback",
        0
      ],
      "mix": [
        "Dry Wet",
        "Dry/Wet",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Mirage Delay",
          "parameters": [
            "time",
            "note",
            "mode",
            "feedback",
            "mix",
            "reverse",
            "divisions",
            "size"
          ]
        },
        "1": {
          "index": 1,
          "name": "Time / Display",
          "parameters": [
            "mode",
            "time",
            "note",
            "feel",
            "display",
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
        "name": "fft.mirage.spectral.maxpat",
        "patcherrelativepath": "../patchers",
        "type": "JSON",
        "implicit": 1
      },
      {
        "name": "fft.mirage.kernel.gendsp",
        "patcherrelativepath": "../code",
        "type": "gDSP",
        "implicit": 1
      },
      {
        "name": "fft.mirage.delay.taps.gendsp",
        "patcherrelativepath": "../code",
        "type": "gDSP",
        "implicit": 1
      },
      {
        "name": "fft.mirage.delay.mix.gendsp",
        "patcherrelativepath": "../code",
        "type": "gDSP",
        "implicit": 1
      },
      {
        "name": "fft.mirage.delay.repeat-time.gendsp",
        "patcherrelativepath": "../code",
        "type": "gDSP",
        "implicit": 1
      }
    ]
  }
}
