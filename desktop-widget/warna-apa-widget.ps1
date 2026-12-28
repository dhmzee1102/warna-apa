Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Speech

$cs = @"
using System;
using System.Drawing;
using System.Runtime.InteropServices;

public class ScreenPicker {
    [DllImport("user32.dll")]
    public static extern short GetAsyncKeyState(int vKey);

    public static Color GetPixelAt(Point p) {
        using (Bitmap bmp = new Bitmap(1, 1)) {
            using (Graphics g = Graphics.FromImage(bmp)) {
                g.CopyFromScreen(p.X, p.Y, 0, 0, new Size(1, 1));
            }
            return bmp.GetPixel(0, 0);
        }
    }
}
"@
Add-Type -TypeDefinition $cs -ReferencedAssemblies System.Drawing

$dict = @(
    @('Pure White', 'White', '#FFFFFF'),
    @('Soft White', 'White', '#F5F5F3'),
    @('Cream', 'Off-White', '#FFF8DC'),
    @('Light Gray', 'Light Gray', '#D4D4D8'),
    @('Medium Gray', 'Gray', '#8E8E93'),
    @('Dark Gray', 'Dark Gray', '#4A4A4F'),
    @('Charcoal', 'Dark Gray', '#33363B'),
    @('Jet Black', 'Black', '#121214'),
    @('True Red', 'Red', '#DC2626'),
    @('Bright Red', 'Bright Red', '#EF233C'),
    @('Crimson', 'Red', '#A41623'),
    @('Burgundy', 'Dark Red', '#6E1423'),
    @('Maroon', 'Dark Red', '#58111A'),
    @('Pale Pink', 'Light Pink', '#FADADD'),
    @('Rose Pink', 'Pink', '#E56B8C'),
    @('Hot Pink', 'Bright Pink', '#EC268F'),
    @('Peach', 'Light Orange', '#FFCBA4'),
    @('True Orange', 'Orange', '#EA580C'),
    @('Bright Orange', 'Bright Orange', '#FF6700'),
    @('Burnt Orange', 'Dark Orange', '#B54816'),
    @('Beige', 'Beige / Tan', '#E5D8C0'),
    @('Khaki', 'Beige / Tan', '#C3B091'),
    @('Medium Brown', 'Brown', '#734A2C'),
    @('Chocolate Brown', 'Dark Brown', '#4A2C18'),
    @('Pale Yellow', 'Light Yellow', '#FEF9C3'),
    @('True Yellow', 'Yellow', '#EAB308'),
    @('Mustard Yellow', 'Dark Yellow', '#B88914'),
    @('Mint Green', 'Light Green', '#98E2B4'),
    @('Lime Green', 'Bright Green', '#65A30D'),
    @('Spring Green', 'Green', '#2EA44F'),
    @('Forest Green', 'Dark Green', '#1E5631'),
    @('Olive Green', 'Dark Green', '#5C662B'),
    @('Turquoise', 'Teal', '#2AC2B8'),
    @('True Teal', 'Teal', '#0D9488'),
    @('Sky Blue', 'Light Blue', '#60A5FA'),
    @('Bright Blue', 'Bright Blue', '#2563EB'),
    @('Royal Blue', 'Blue', '#1D4ED8'),
    @('Navy Blue', 'Dark Blue', '#1B2E59'),
    @('Lavender', 'Light Purple', '#C4B5FD'),
    @('True Purple', 'Purple', '#7C3AED'),
    @('Royal Purple', 'Dark Purple', '#581C87')
)

function Convert-RgbToLab([int]$r, [int]$g, [int]$b) {
    $lin = {
        param([int]$c)
        $v = $c / 255.0
        if ($v -le 0.04045) { return $v / 12.92 }
        return [Math]::Pow(($v + 0.055) / 1.055, 2.4)
    }
    $rl = & $lin $r; $gl = & $lin $g; $bl = & $lin $b
    $x = ($rl * 0.4124564 + $gl * 0.3575761 + $bl * 0.1804375) / 0.95047
    $y = ($rl * 0.2126729 + $gl * 0.7151522 + $bl * 0.0721750)
    $z = ($rl * 0.0193339 + $gl * 0.1191920 + $bl * 0.9503041) / 1.08883
    $f = {
        param([double]$t)
        if ($t -gt (216.0 / 24389.0)) { return [Math]::Cbrt($t) }
        return ((24389.0 / 27.0) * $t + 16.0) / 116.0
    }
    $fx = & $f $x; $fy = & $f $y; $fz = & $f $z
    return @((116.0 * $fy - 16.0), (500.0 * ($fx - $fy)), (200.0 * ($fy - $fz)))
}

function Identify-Color([System.Drawing.Color]$c) {
    $lab1 = Convert-RgbToLab $c.R $c.G $c.B
    $best = $dict[0]
    $bestDist = [double]::MaxValue
    foreach ($entry in $dict) {
        $ref = [System.Drawing.ColorTranslator]::FromHtml($entry[2])
        $lab2 = Convert-RgbToLab $ref.R $ref.G $ref.B
        $d = [Math]::Sqrt(
            [Math]::Pow($lab1[0] - $lab2[0], 2) +
            [Math]::Pow($lab1[1] - $lab2[1], 2) +
            [Math]::Pow($lab1[2] - $lab2[2], 2)
        )
        if ($d -lt $bestDist) {
            $bestDist = $d
            $best = $entry
        }
    }
    $hex = "#{0:X2}{1:X2}{2:X2}" -f $c.R, $c.G, $c.B
    return @{ Shade = $best[0]; Family = $best[1]; Hex = $hex }
}

$speech = New-Object System.Speech.Synthesis.SpeechSynthesizer

$form = New-Object System.Windows.Forms.Form
$form.Text = "Warna Apa"
$form.Size = New-Object System.Drawing.Size(290, 175)
$form.TopMost = $true
$form.FormBorderStyle = 'FixedToolWindow'
$form.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#FAFAFA')
$form.StartPosition = 'Manual'
$screen = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$form.Location = New-Object System.Drawing.Point(($screen.Right - 310), ($screen.Bottom - 195))

$pickBtn = New-Object System.Windows.Forms.Button
$pickBtn.Text = "Pick Color"
$pickBtn.Location = New-Object System.Drawing.Point(12, 10)
$pickBtn.Size = New-Object System.Drawing.Size(95, 32)
$pickBtn.FlatStyle = 'Flat'
$pickBtn.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#111113')
$pickBtn.ForeColor = [System.Drawing.Color]::White
$pickBtn.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
$form.Controls.Add($pickBtn)

$speakBtn = New-Object System.Windows.Forms.Button
$speakBtn.Text = "Speak"
$speakBtn.Location = New-Object System.Drawing.Point(115, 10)
$speakBtn.Size = New-Object System.Drawing.Size(75, 32)
$speakBtn.FlatStyle = 'Flat'
$speakBtn.Enabled = $false
$form.Controls.Add($speakBtn)

$copyBtn = New-Object System.Windows.Forms.Button
$copyBtn.Text = "Copy"
$copyBtn.Location = New-Object System.Drawing.Point(198, 10)
$copyBtn.Size = New-Object System.Drawing.Size(66, 32)
$copyBtn.FlatStyle = 'Flat'
$copyBtn.Enabled = $false
$form.Controls.Add($copyBtn)

$swatch = New-Object System.Windows.Forms.Panel
$swatch.Location = New-Object System.Drawing.Point(12, 54)
$swatch.Size = New-Object System.Drawing.Size(48, 48)
$swatch.BorderStyle = 'FixedSingle'
$swatch.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#F4F4F5')
$form.Controls.Add($swatch)

$familyLbl = New-Object System.Windows.Forms.Label
$familyLbl.Text = "Ready"
$familyLbl.Location = New-Object System.Drawing.Point(70, 52)
$familyLbl.Size = New-Object System.Drawing.Size(195, 24)
$familyLbl.Font = New-Object System.Drawing.Font("Segoe UI", 12, [System.Drawing.FontStyle]::Bold)
$form.Controls.Add($familyLbl)

$shadeLbl = New-Object System.Windows.Forms.Label
$shadeLbl.Text = "Click Pick Color, then click anywhere"
$shadeLbl.Location = New-Object System.Drawing.Point(70, 78)
$shadeLbl.Size = New-Object System.Drawing.Size(195, 20)
$shadeLbl.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#4A4A52')
$shadeLbl.Font = New-Object System.Drawing.Font("Segoe UI", 8.5)
$form.Controls.Add($shadeLbl)

$hexLbl = New-Object System.Windows.Forms.Label
$hexLbl.Text = ""
$hexLbl.Location = New-Object System.Drawing.Point(70, 100)
$hexLbl.Size = New-Object System.Drawing.Size(195, 18)
$hexLbl.Font = New-Object System.Drawing.Font("Consolas", 9)
$form.Controls.Add($hexLbl)

$script:lastResult = $null
$script:picking = $false

$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 30
$timer.Add_Tick({
    if (-not $script:picking) { return }
    # Left mouse button (0x01) pressed
    if (([ScreenPicker]::GetAsyncKeyState(0x01) -band 0x8000) -ne 0) {
        $script:picking = $false
        $timer.Stop()
        $form.Cursor = [System.Windows.Forms.Cursors]::Default
        $pos = [System.Windows.Forms.Cursor]::Position
        $col = [ScreenPicker]::GetPixelAt($pos)
        $res = Identify-Color $col
        $script:lastResult = $res
        $swatch.BackColor = $col
        $familyLbl.Text = $res.Family
        $shadeLbl.Text = "Shade: $($res.Shade)"
        $hexLbl.Text = $res.Hex
        $speakBtn.Enabled = $true
        $copyBtn.Enabled = $true
        $pickBtn.Text = "Pick Color"
    }
})

$pickBtn.Add_Click({
    $script:picking = $true
    $pickBtn.Text = "Click..."
    $form.Cursor = [System.Windows.Forms.Cursors]::Cross
    Start-Sleep -Milliseconds 180
    $timer.Start()
})

$speakBtn.Add_Click({
    if ($script:lastResult) {
        $speech.SpeakAsyncCancelAll()
        $speech.SpeakAsync("$($script:lastResult.Family), $($script:lastResult.Shade) shade.") | Out-Null
    }
})

$copyBtn.Add_Click({
    if ($script:lastResult) {
        [System.Windows.Forms.Clipboard]::SetText($script:lastResult.Hex)
        $copyBtn.Text = "Copied"
    }
})

[void]$form.ShowDialog()
