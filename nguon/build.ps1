# Ghep du lieu tu vung vao template.html -> ..\Tu-vung-HSK4-HSK5.html
# Du lieu: hsk4.txt (chu|pinyin|nghia), ex4.txt (chu|cau vi du|dich), hsk5a/b/c.txt (chu|pinyin|nghia|cau vi du|dich)
$ErrorActionPreference = 'Stop'
$d = $PSScriptRoot
function Read-Lines($f) { [IO.File]::ReadAllLines((Join-Path $d $f), [Text.Encoding]::UTF8) | Where-Object { $_.Trim() } }
function Esc-Js($s) { ($s -replace '\\', '\\' -replace '"', '\"') }

$out = New-Object System.Collections.Generic.List[string]
$a = @(Read-Lines 'hsk4.txt'); $b = @(Read-Lines 'ex4.txt')
if ($a.Count -ne $b.Count) { throw "hsk4.txt ($($a.Count)) va ex4.txt ($($b.Count)) lech so dong" }
for ($i = 0; $i -lt $a.Count; $i++) {
  $x = $a[$i] -split '\|'; $y = $b[$i] -split '\|'
  if ($x[0] -ne $y[0]) { throw "Dong $($i+1) lech: $($x[0]) / $($y[0])" }
  $out.Add('{"h":"' + (Esc-Js $x[0]) + '","p":"' + (Esc-Js $x[1]) + '","m":"' + (Esc-Js $x[2]) + '","e":"' + (Esc-Js $y[1]) + '","v":"' + (Esc-Js $y[2]) + '","l":4}')
}
foreach ($f in 'hsk5a.txt', 'hsk5b.txt', 'hsk5c.txt') {
  foreach ($line in Read-Lines $f) {
    $x = $line -split '\|'
    if ($x.Count -ne 5) { throw "$f sai dinh dang: $line" }
    $out.Add('{"h":"' + (Esc-Js $x[0]) + '","p":"' + (Esc-Js $x[1]) + '","m":"' + (Esc-Js $x[2]) + '","e":"' + (Esc-Js $x[3]) + '","v":"' + (Esc-Js $x[4]) + '","l":5}')
  }
}
$json = '[' + ($out -join ",`n") + ']'
$tpl = [IO.File]::ReadAllText((Join-Path $d 'template.html'), [Text.Encoding]::UTF8)
$html = $tpl.Replace('/*__DATA__*/', $json)
$dest = Join-Path (Split-Path $d -Parent) 'Tu-vung-HSK4-HSK5.html'
[IO.File]::WriteAllText($dest, $html, (New-Object Text.UTF8Encoding($false)))
"Da tao $dest - $($out.Count) tu"
