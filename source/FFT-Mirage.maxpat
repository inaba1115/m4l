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
      1250,
      950
    ],
    "default_fontname": "Arial",
    "default_fontsize": 12,
    "boxes": [
      {
        "box": {
          "id": "mirage-background",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            0,
            0,
            820,
            169
          ],
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            820,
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
            124,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            12,
            4,
            124,
            24
          ],
          "text": "FFT MIRAGE",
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
            144,
            8,
            160,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            144,
            8,
            160,
            16
          ],
          "text": "SPECTRAL REFLECTION",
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
            492,
            52
          ],
          "presentation": 1,
          "presentation_rect": [
            52,
            32,
            492,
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
            490,
            50
          ],
          "presentation": 1,
          "presentation_rect": [
            53,
            33,
            490,
            50
          ],
          "outlettype": [
            "list"
          ],
          "varname": "MirageSpectrogramL",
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
            492,
            52
          ],
          "presentation": 1,
          "presentation_rect": [
            52,
            92,
            492,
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
            490,
            50
          ],
          "presentation": 1,
          "presentation_rect": [
            53,
            93,
            490,
            50
          ],
          "outlettype": [
            "list"
          ],
          "varname": "MirageSpectrogramR",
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
            480,
            148,
            64,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            480,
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
          "id": "control-divider",
          "maxclass": "panel",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            560,
            12,
            1,
            145
          ],
          "presentation": 1,
          "presentation_rect": [
            560,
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
          "id": "control-title",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            576,
            8,
            232,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            576,
            8,
            232,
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
            576,
            28,
            112,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            576,
            28,
            112,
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
            576,
            48,
            112,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            576,
            48,
            112,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDivisions",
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
          "annotation": "N=1 reverses the entire spectrum. N≥2 compresses the full spectrum into each of N equal bands, alternating forward and reversed copies.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": [
                "1",
                "2",
                "4",
                "8",
                "16",
                "32",
                "64"
              ],
              "parameter_initial": [
                2
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Divisions",
              "parameter_shortname": "N",
              "parameter_mmin": 0,
              "parameter_mmax": 6,
              "parameter_type": 2
            }
          }
        }
      },
      {
        "box": {
          "id": "size-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            696,
            28,
            112,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            696,
            28,
            112,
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
            696,
            48,
            112,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            696,
            48,
            112,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageSize",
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
          "annotation": "FFT length in samples. Larger sizes resolve finer frequency detail with more time smearing. Can be changed during playback.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": [
                "1024",
                "2048",
                "4096",
                "8192"
              ],
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "FFT Size",
              "parameter_shortname": "FFT Size",
              "parameter_mmin": 0,
              "parameter_mmax": 3,
              "parameter_type": 2
            }
          }
        }
      },
      {
        "box": {
          "id": "display-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            576,
            80,
            112,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            576,
            80,
            112,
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
            576,
            100,
            112,
            24
          ],
          "presentation": 1,
          "presentation_rect": [
            576,
            100,
            112,
            24
          ],
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageDisplay",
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
          "annotation": "Choose the signal shown in the spectrogram: input, transformed wet signal, or mixed output. Does not change the sound.",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": [
                "IN",
                "WET",
                "OUT"
              ],
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Display",
              "parameter_shortname": "Display",
              "parameter_mmin": 0,
              "parameter_mmax": 2,
              "parameter_type": 2
            }
          }
        }
      },
      {
        "box": {
          "id": "mix",
          "maxclass": "live.dial",
          "numinlets": 1,
          "numoutlets": 2,
          "patching_rect": [
            720,
            100,
            64,
            62
          ],
          "presentation": 1,
          "presentation_rect": [
            720,
            100,
            64,
            62
          ],
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "varname": "MirageMix",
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
          "annotation": "Mix the latency-aligned original and transformed signals. 0% is dry only; 100% is wet only.",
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
          }
        }
      },
      {
        "box": {
          "id": "mix-label",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            696,
            80,
            112,
            16
          ],
          "presentation": 1,
          "presentation_rect": [
            696,
            80,
            112,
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
            700,
            850,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 0
        }
      },
      {
        "box": {
          "id": "engine-1024",
          "maxclass": "newobj",
          "text": "pfft~ fft.mirage.spectral 1024 4 0 1 args 1024",
          "patching_rect": [
            30,
            330,
            276,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "align-1024-0",
          "maxclass": "newobj",
          "text": "delay~ 8192 7168",
          "patching_rect": [
            30,
            375,
            96,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "align-1024-1",
          "maxclass": "newobj",
          "text": "delay~ 8192 7168",
          "patching_rect": [
            30,
            405,
            96,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "engine-2048",
          "maxclass": "newobj",
          "text": "pfft~ fft.mirage.spectral 2048 4 0 1 args 2048",
          "patching_rect": [
            320,
            330,
            276,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "align-2048-0",
          "maxclass": "newobj",
          "text": "delay~ 8192 6144",
          "patching_rect": [
            320,
            375,
            96,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "align-2048-1",
          "maxclass": "newobj",
          "text": "delay~ 8192 6144",
          "patching_rect": [
            320,
            405,
            96,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "engine-4096",
          "maxclass": "newobj",
          "text": "pfft~ fft.mirage.spectral 4096 4 0 1 args 4096",
          "patching_rect": [
            610,
            330,
            276,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "align-4096-0",
          "maxclass": "newobj",
          "text": "delay~ 8192 4096",
          "patching_rect": [
            610,
            375,
            96,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "align-4096-1",
          "maxclass": "newobj",
          "text": "delay~ 8192 4096",
          "patching_rect": [
            610,
            405,
            96,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "engine-8192",
          "maxclass": "newobj",
          "text": "pfft~ fft.mirage.spectral 8192 4 0 1 args 8192",
          "patching_rect": [
            900,
            330,
            276,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "mixer",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.mix",
          "patching_rect": [
            500,
            610,
            114,
            22
          ],
          "numinlets": 10,
          "numoutlets": 4
        }
      },
      {
        "box": {
          "id": "dry-0",
          "maxclass": "newobj",
          "text": "delay~ 8192 8192",
          "patching_rect": [
            30,
            500,
            96,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "display-select-0",
          "maxclass": "newobj",
          "text": "selector~ 3 2",
          "patching_rect": [
            400,
            710,
            80,
            22
          ],
          "numinlets": 4,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "dry-1",
          "maxclass": "newobj",
          "text": "delay~ 8192 8192",
          "patching_rect": [
            250,
            500,
            96,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "display-select-1",
          "maxclass": "newobj",
          "text": "selector~ 3 2",
          "patching_rect": [
            700,
            710,
            80,
            22
          ],
          "numinlets": 4,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "n-map",
          "maxclass": "newobj",
          "text": "expr pow(2\\, $i1)",
          "patching_rect": [
            30,
            900,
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
            200,
            900,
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
            390,
            900,
            84,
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
            590,
            900,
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
            700,
            900,
            80,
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
            880,
            900,
            80,
            22
          ],
          "numinlets": 2,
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
            980,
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
            180,
            980,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "restore-controls",
          "maxclass": "newobj",
          "text": "t b b b b",
          "patching_rect": [
            300,
            980,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 4
        }
      },
      {
        "box": {
          "id": "dsp-state",
          "maxclass": "newobj",
          "text": "dspstate~",
          "patching_rect": [
            500,
            980,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "nyquist",
          "maxclass": "newobj",
          "text": "* 0.5",
          "patching_rect": [
            650,
            980,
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
            780,
            980,
            102,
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
          "text": "t b b",
          "patching_rect": [
            20,
            1040,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "reset-buffers",
          "maxclass": "newobj",
          "text": "t b b",
          "patching_rect": [
            180,
            1040,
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
          "id": "lifecycle-reset",
          "maxclass": "message",
          "text": "reset",
          "patching_rect": [
            450,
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
          "id": "enabled",
          "maxclass": "newobj",
          "text": "sel 1",
          "patching_rect": [
            600,
            1040,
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
            700,
            1040,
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
            820,
            1040,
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
            "align-1024-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "align-1024-0",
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
            "audio-in",
            1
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
            "align-1024-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "align-1024-1",
            0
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
            "audio-in",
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
            "align-2048-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "align-2048-0",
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
            "audio-in",
            1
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
            "align-2048-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "align-2048-1",
            0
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
            "audio-in",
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
            "align-4096-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "align-4096-0",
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
            "audio-in",
            1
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
            "align-4096-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "align-4096-1",
            0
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
            "audio-in",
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
            "audio-in",
            1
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
            "audio-in",
            0
          ],
          "destination": [
            "dry-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "dry-0",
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
            "dry-0",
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
            "dry-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "dry-1",
            0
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
            "dry-1",
            0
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
            "lifecycle",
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
            "divisions",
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
            "size",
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
            "ready-defer",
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
            "lifecycle",
            1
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
            "mixer",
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
            "align-1024-0",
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
            "align-1024-1",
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
            "align-2048-0",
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
            "align-2048-1",
            0
          ],
          "order": 7
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "align-4096-0",
            0
          ],
          "order": 8
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "align-4096-1",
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
            "dry-0",
            0
          ],
          "order": 10
        }
      },
      {
        "patchline": {
          "source": [
            "lifecycle-clear",
            0
          ],
          "destination": [
            "dry-1",
            0
          ],
          "order": 11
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
    "devicewidth": 820,
    "latency": 8192,
    "bgcolor": [
      0.055,
      0.066,
      0.075,
      1
    ],
    "description": "Stereo FFT spectral compression and alternating frequency mirrors",
    "digest": "Compress, mirror and repeat the spectrum; live FFT size switching",
    "tags": "FFT Mirage spectral mirror audio effect",
    "project": {
      "name": "FFT Mirage",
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
      "mix": [
        "Dry Wet",
        "Dry/Wet",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "FFT Mirage",
          "parameters": [
            "divisions",
            "size",
            "mix",
            "display",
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
        "name": "fft.mirage.mix.gendsp",
        "patcherrelativepath": "../code",
        "type": "gDSP",
        "implicit": 1
      }
    ]
  }
}
