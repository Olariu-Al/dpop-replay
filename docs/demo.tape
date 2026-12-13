# Records docs/demo.mp4 + docs/demo.gif from one live run: vhs docs/demo.tape
Output docs/demo.mp4
Output docs/demo.gif
Set Shell bash
Set FontSize 18
Set Width 1280
Set Height 720
Set Padding 20
Set TypingSpeed 25ms
Set Theme "Catppuccin Mocha"

Hide
Type "export PS1='> ' && clear" Enter
Show

Type "# dpop-replay: what if a 1Claw agent token leaks? Process A gets two tokens:" Enter
Type "# a plain bearer token and a DPoP-bound one, then leaks both to a file." Enter
Sleep 1s
Type "npm run -s steal" Enter
Wait@30s
Sleep 4s
Type "# Process B is the attacker: no agent key, no private key, only the stolen tokens." Enter
Sleep 1s
Type "npm run -s replay" Enter
Wait@30s
Sleep 4s
Type "# The bearer token still works. The DPoP-bound one is useless without A's key." Enter
Sleep 5s
