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
          "id": "fft-in-0",
          "maxclass": "newobj",
          "text": "fftin~ 1",
          "patching_rect": [
            30,
            40,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "kernel-0",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.kernel @fftsize #1",
          "patching_rect": [
            30,
            145,
            204,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "fft-out-0",
          "maxclass": "newobj",
          "text": "fftout~ 1",
          "patching_rect": [
            30,
            250,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 0
        }
      },
      {
        "box": {
          "id": "fft-in-1",
          "maxclass": "newobj",
          "text": "fftin~ 2",
          "patching_rect": [
            590,
            40,
            80,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3
        }
      },
      {
        "box": {
          "id": "kernel-1",
          "maxclass": "newobj",
          "text": "gen~ fft.mirage.kernel @fftsize #1",
          "patching_rect": [
            590,
            145,
            204,
            22
          ],
          "numinlets": 3,
          "numoutlets": 2
        }
      },
      {
        "box": {
          "id": "fft-out-1",
          "maxclass": "newobj",
          "text": "fftout~ 2",
          "patching_rect": [
            590,
            250,
            80,
            22
          ],
          "numinlets": 2,
          "numoutlets": 0
        }
      },
      {
        "box": {
          "id": "control",
          "maxclass": "newobj",
          "text": "in 3",
          "patching_rect": [
            390,
            80,
            80,
            22
          ],
          "numinlets": 0,
          "numoutlets": 1
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "fft-in-0",
            0
          ],
          "destination": [
            "kernel-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-in-0",
            1
          ],
          "destination": [
            "kernel-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-in-0",
            2
          ],
          "destination": [
            "kernel-0",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "kernel-0",
            0
          ],
          "destination": [
            "fft-out-0",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "kernel-0",
            1
          ],
          "destination": [
            "fft-out-0",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-in-1",
            0
          ],
          "destination": [
            "kernel-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-in-1",
            1
          ],
          "destination": [
            "kernel-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "fft-in-1",
            2
          ],
          "destination": [
            "kernel-1",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "kernel-1",
            0
          ],
          "destination": [
            "fft-out-1",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "kernel-1",
            1
          ],
          "destination": [
            "fft-out-1",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "control",
            0
          ],
          "destination": [
            "kernel-0",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "control",
            0
          ],
          "destination": [
            "kernel-1",
            0
          ],
          "order": 1
        }
      }
    ],
    "description": "FFT Mirage stereo full-spectrum analysis / resynthesis; overlap 4",
    "dependency_cache": [
      {
        "name": "fft.mirage.kernel.gendsp",
        "patcherrelativepath": "../code",
        "type": "gDSP",
        "implicit": 1
      }
    ]
  }
}
