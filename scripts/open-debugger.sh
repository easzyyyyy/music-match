# Enter the URL of your dev server (no trailing `/`)
CODESPACE="http://127.0.0.1:8081"

# Gets the `webSocketDebuggerUrl` of the most recently connected device
WS_DEBUGGER_URL="/$(curl -s "$CODESPACE/json" | jq -r '.[-1].webSocketDebuggerUrl' | cut -d'/' -f4-)"

# Urlencodes the url
ENCODED_URL="$(python3 -c "import urllib.parse;print(urllib.parse.quote('$WS_DEBUGGER_URL'))")"

# Prepares the devtools url
DEVTOOLS_URL="$CODESPACE/debugger-frontend/rn_fusebox.html?ws=$ENCODED_URL"

# Opens the devtools url in Chrome
open -a "Google Chrome" "$DEVTOOLS_URL"
