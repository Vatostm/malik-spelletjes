def voice_file(key):
    """Same FNV-1a hash as js/voicekey.js (over Unicode code points)."""
    h = 0x811c9dc5
    for ch in key:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xffffffff
    return format(h, '08x')
