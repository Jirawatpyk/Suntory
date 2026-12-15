# Times every spoken word of the voice-over (spec AU-16): for each line, the second at which each word starts in src/media/audio/<ID>.mp3,
# written to test/fixtures/vo-words.json. COURSE.timing is set from it, and unit/timing.test.mjs checks the two against each other.
# Usage (Windows PowerShell 5.1):  powershell -NoProfile -ExecutionPolicy Bypass -File tools/words.ps1 [C5-06 C5-07 ...]
#   No IDs: every line of the script. With IDs: those lines again, the rest of the file kept.
# How: Windows' own speech recogniser (System.Speech, en-US, offline) is given the script's words as the only thing it may hear, so it says
# where they are, not what they are. A line it refuses is played to it lower and slower, then higher and faster (a higher voice is often
# heard only then), its times scaled back; one it still refuses is cut at its pauses and heard in pieces. A word it could not place is null.
# Each line keeps the start of its MP3's sha256, so a recording replaced without running this again is noticed (unit/timing.test.mjs).
# Measured on 15 Dec 2026 against 179 pauses: within 0.14 s of every one, but for the first word of C5-03 (about 0.4 s early: a breath before
# the speech is taken for it). Needs ffmpeg and ffprobe on the PATH. Nothing is sent anywhere.
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Ids)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$root = Split-Path $PSScriptRoot -Parent; $out = Join-Path $root 'test\fixtures\vo-words.json'
$utf8 = New-Object Text.UTF8Encoding($false); $inv = [Globalization.CultureInfo]::InvariantCulture; $en = [Globalization.CultureInfo]'en-US'
$bf = [Reflection.BindingFlags]'NonPublic,Instance'
$lines = ([IO.File]::ReadAllText((Join-Path $root 'test\fixtures\vo-script-v1.2.json'), $utf8) | ConvertFrom-Json).lines

# a line's words, one for each word said: "you've" is one, "round-dollar" two, a dash none (unit/timing.test.mjs counts the same way)
$quotes = '[' + [char]0x2018 + [char]0x2019 + ']'; $dashes = '[' + [char]0x2013 + [char]0x2014 + '-]'   # by code: this file stays ASCII, which PowerShell 5.1 reads the same everywhere
function Split-Words([string]$t) { @(($t -replace $quotes, "'" -replace $dashes, ' ') -split '\s+' | ForEach-Object { $_ -replace "[^A-Za-z0-9']", '' } | Where-Object { $_ }) }
function Invoke-Tool([string]$exe, [string]$arguments) {   # its stderr, where ffmpeg reports, or its stdout
  $p = New-Object Diagnostics.Process; $p.StartInfo = New-Object Diagnostics.ProcessStartInfo($exe, $arguments); $p.StartInfo.UseShellExecute = $false; $p.StartInfo.CreateNoWindow = $true
  $p.StartInfo.RedirectStandardError = $true; $p.StartInfo.RedirectStandardOutput = $true; [void]$p.Start(); $o = $p.StandardOutput.ReadToEndAsync(); $e = $p.StandardError.ReadToEnd(); $p.WaitForExit(); $e + $o.Result }
$n = 0; function Export-Wav([string]$mp3, [double]$from, [double]$to, [double]$rate) {   # 0.3 s of silence before, 0.6 s after: the recogniser needs some
  $f = Join-Path $tmp ("$($script:n).wav"); $script:n++
  [void](Invoke-Tool 'ffmpeg' ([string]::Format($inv, '-v error -y -i "{2}" -af atrim=start={0:0.000}:end={1:0.000},asetpts=PTS-STARTPTS,aresample=44100,asetrate={4:0},aresample=16000,adelay=300,apad=pad_dur=0.6 -ar 16000 -ac 1 -c:a pcm_s16le "{3}"', $from, $to, $mp3, $f, (44100 * $rate)))); $f }
# what the recogniser hears in a file when it may only hear one of $phrases: the words, each with its second from $base
function Get-Heard([string]$wav, [string[]]$phrases, [double]$base, [double]$rate) {
  $r = New-Object System.Speech.Recognition.SpeechRecognitionEngine($en)
  try {
    $r.InitialSilenceTimeout = [TimeSpan]::Zero; $r.BabbleTimeout = [TimeSpan]::Zero; $r.EndSilenceTimeout = [TimeSpan]::FromSeconds(3); $r.EndSilenceTimeoutAmbiguous = [TimeSpan]::FromSeconds(3)
    foreach ($p in $phrases) { $g = New-Object System.Speech.Recognition.GrammarBuilder($p); $g.Culture = $en; $r.LoadGrammar((New-Object System.Speech.Recognition.Grammar($g))) }
    $r.UpdateRecognizerSetting('CFGConfidenceRejectionThreshold', 0); $r.UpdateRecognizerSetting('AdaptationOn', 0); $r.UpdateRecognizerSetting('PersistedBackgroundAdaptation', 0);   # no learning from what it hears: the same answer every run, and nothing kept in the Windows speech profile
    $r.SetInputToWaveFile($wav)
    try { $h = $r.Recognize() } catch { $h = $null }
    if (-not $h) { return }
    foreach ($w in $h.Words) { $at = $w.GetType().GetField('_audioPosition', $bf).GetValue($w).TotalSeconds + $h.Audio.AudioPosition.TotalSeconds - 0.3; $at = $at * $rate + $base; [pscustomobject]@{ word = $w.Text; at = [math]::Max([double]0, [math]::Round($at, 2)) } }
  } finally { $r.Dispose() } }

$rates = 1, 0.8, 0.9, 1.1
function Get-Placed([string]$mp3, [double]$from, [double]$to, [string[]]$phrases, [int]$least) { foreach ($rate in $rates) { $h = @(Get-Heard (Export-Wav $mp3 $from $to $rate) $phrases $from $rate); if ($h.Count -ge $least) { return $h } } }

$all = [ordered]@{}
if (Test-Path $out) { $old = [IO.File]::ReadAllText($out, $utf8) | ConvertFrom-Json; foreach ($p in $old.PSObject.Properties) { $all[$p.Name] = $p.Value } }
$bad = @($Ids | Where-Object { $_ -and @($lines.id) -notcontains $_ }); if ($bad) { throw "Not a line of the script: $($bad -join ' ')" }
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('vo-words-' + [Guid]::NewGuid().ToString('N')); New-Item -ItemType Directory $tmp | Out-Null
try {
foreach ($l in $lines) {
  if ($Ids -and $Ids -notcontains $l.id) { continue }
  $mp3 = Join-Path $root "src\media\audio\$($l.id).mp3"; if (-not (Test-Path $mp3)) { "$($l.id)  no recording"; continue }
  $w = @(Split-Words $l.text); $at = New-Object object[] $w.Count
  $len = [double]::Parse((Invoke-Tool 'ffprobe' "-v error -show_entries format=duration -of csv=p=0 `"$mp3`"").Trim(), $inv)
  $how = 'whole'; $h = @(Get-Placed $mp3 0 $len @($w -join ' ') $w.Count)
  if ($h.Count -eq $w.Count) { for ($k = 0; $k -lt $w.Count; $k++) { $at[$k] = $h[$k].at } }
  else {
    $how = 'in pieces'
    $clauses = @([regex]::Matches(($l.text -replace ('[' + [char]0x2013 + [char]0x2014 + ']'), ','), '[^.!?:,]+[.!?:,]*') | ForEach-Object { , @(Split-Words $_.Value) } | Where-Object { $_.Count })
    $runs = @(); for ($i = 0; $i -lt $clauses.Count; $i++) { for ($j = $i; $j -lt [math]::Min($clauses.Count, $i + 5); $j++) { $runs += (($clauses[$i..$j] | ForEach-Object { $_ }) -join ' ') } }
    $o = Invoke-Tool 'ffmpeg' "-nostats -i `"$mp3`" -af silencedetect=noise=-40dB:d=0.26 -f null -"
    $s = @([regex]::Matches($o, 'silence_start: (-?[\d.]+)') | ForEach-Object { [double]::Parse($_.Groups[1].Value, $inv) }); $e = @([regex]::Matches($o, 'silence_end: ([\d.]+)') | ForEach-Object { [double]::Parse($_.Groups[1].Value, $inv) })
    $pieces = @(); $from = 0; for ($i = 0; $i -lt $s.Count; $i++) { if ($s[$i] - $from -gt 0.25) { $pieces += , @($from, $s[$i]) }; $from = if ($i -lt $e.Count) { $e[$i] } else { $len } }; if ($len - $from -gt 0.25) { $pieces += , @($from, $len) }
    $done = 0
    foreach ($p in $pieces) { $a = [math]::Max([double]0, $p[0] - 0.12); $h = @(Get-Placed $mp3 $a ([math]::Min($len, $p[1] + 0.12)) $runs 1); if (-not $h.Count) { continue }
      for ($k = $done; $k -le $w.Count - $h.Count; $k++) { $same = $true; for ($j = 0; $j -lt $h.Count; $j++) { if ($w[$k + $j] -ne $h[$j].word) { $same = $false; break } }
        if ($same) { for ($j = 0; $j -lt $h.Count; $j++) { $at[$k + $j] = $h[$j].at }; $done = $k + $h.Count; break } } } }
  $all[$l.id] = [pscustomobject]@{ mp3 = (Get-FileHash $mp3 -Algorithm SHA256).Hash.Substring(0, 12).ToLower(); words = $at }; $no = @($at | Where-Object { $null -eq $_ }).Count
  "$($l.id)  $($w.Count) words, $how$(if ($no) { ", $no not placed" })"
}
$rows = foreach ($l in $lines) { if ($all.Contains($l.id)) { '  "' + $l.id + '": { "mp3": "' + $all[$l.id].mp3 + '", "words": [' + ((@($all[$l.id].words) | ForEach-Object { if ($null -eq $_) { 'null' } else { ([double]$_).ToString('0.##', $inv) } }) -join ', ') + '] }' } }
[IO.File]::WriteAllText($out, "{`n" + ($rows -join ",`n") + "`n}`n", $utf8)
} finally { Get-ChildItem $tmp -File | Remove-Item; Remove-Item $tmp }
