' Run the web server in the background (no window).
' Used at Windows startup so the site is always open at http://localhost:3000
Set shell = CreateObject("WScript.Shell")
shell.CurrentDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
shell.Run "node server.js", 0, False
