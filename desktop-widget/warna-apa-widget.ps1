Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Speech

$cs = @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;

public class WindowHelper {
    [DllImport("user32.dll")]
    public static extern bool ReleaseCapture();

    [DllImport("user32.dll")]
    public static extern int SendMessage(IntPtr hWnd, int Msg, int wParam, int lParam);

    public static void DragWindow(IntPtr handle) {
        ReleaseCapture();
        SendMessage(handle, 0xA1, 0x2, 0);
    }

    public static Region CreateRoundedRegion(int width, int height, int radius) {
        GraphicsPath path = new GraphicsPath();
        int d = radius * 2;
        path.AddArc(0, 0, d, d, 180, 90);
        path.AddArc(width - d, 0, d, d, 270, 90);
        path.AddArc(width - d, height - d, d, d, 0, 90);
        path.AddArc(0, height - d, d, d, 90, 90);
        path.CloseFigure();
        return new Region(path);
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
$form.Size = New-Object System.Drawing.Size(284, 152)
$form.TopMost = $true
$form.FormBorderStyle = 'None'
$form.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#FFFDF9')
$form.StartPosition = 'Manual'
$screen = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$form.Location = New-Object System.Drawing.Point(($screen.Right - 304), ($screen.Bottom - 172))
$form.Region = [WindowHelper]::CreateRoundedRegion(284, 152, 16)

# Subtle outer border
$form.Add_Paint({
    param($s, $e)
    $pen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#D4D4D8'), 2)
    $e.Graphics.DrawPath($pen, (New-Object System.Drawing.Drawing2D.GraphicsPath))
    $e.Graphics.DrawRectangle($pen, 1, 1, 281, 149)
})

# Allow dragging anywhere on the form background
$dragHandler = {
    if ($_.Button -eq [System.Windows.Forms.MouseButtons]::Left) {
        [WindowHelper]::DragWindow($form.Handle)
    }
}
$form.Add_MouseDown($dragHandler)

# Top-left title label (draggable)
$titleLbl = New-Object System.Windows.Forms.Label
$titleLbl.Text = "Warna Apa"
$titleLbl.Location = New-Object System.Drawing.Point(14, 10)
$titleLbl.Size = New-Object System.Drawing.Size(120, 20)
$titleLbl.Font = New-Object System.Drawing.Font("Segoe UI", 9.5, [System.Drawing.FontStyle]::Bold)
$titleLbl.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#111113')
$titleLbl.Add_MouseDown($dragHandler)
$form.Controls.Add($titleLbl)

# Minimize & Close icon buttons (top-right)
$minBtn = New-Object System.Windows.Forms.Button
$minBtn.Text = [char]0x2014
$minBtn.Location = New-Object System.Drawing.Point(222, 6)
$minBtn.Size = New-Object System.Drawing.Size(26, 24)
$minBtn.FlatStyle = 'Flat'
$minBtn.FlatAppearance.BorderSize = 0
$minBtn.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#52525B')
$minBtn.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
$minBtn.Add_Click({ $form.WindowState = 'Minimized' })
$form.Controls.Add($minBtn)

$closeBtn = New-Object System.Windows.Forms.Button
$closeBtn.Text = [char]0x2715
$closeBtn.Location = New-Object System.Drawing.Point(250, 6)
$closeBtn.Size = New-Object System.Drawing.Size(26, 24)
$closeBtn.FlatStyle = 'Flat'
$closeBtn.FlatAppearance.BorderSize = 0
$closeBtn.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#52525B')
$closeBtn.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
$closeBtn.Add_Click({ $form.Close() })
$form.Controls.Add($closeBtn)

# Swatch + Readout
$swatch = New-Object System.Windows.Forms.Panel
$swatch.Location = New-Object System.Drawing.Point(14, 38)
$swatch.Size = New-Object System.Drawing.Size(48, 48)
$swatch.BorderStyle = 'FixedSingle'
$swatch.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#F4F4F5')
$form.Controls.Add($swatch)

$familyLbl = New-Object System.Windows.Forms.Label
$familyLbl.Text = "Ready"
$familyLbl.Location = New-Object System.Drawing.Point(72, 36)
$familyLbl.Size = New-Object System.Drawing.Size(198, 22)
$familyLbl.Font = New-Object System.Drawing.Font("Segoe UI", 11.5, [System.Drawing.FontStyle]::Bold)
$familyLbl.Add_MouseDown($dragHandler)
$form.Controls.Add($familyLbl)

$shadeLbl = New-Object System.Windows.Forms.Label
$shadeLbl.Text = "Click Pick to freeze & sample"
$shadeLbl.Location = New-Object System.Drawing.Point(72, 59)
$shadeLbl.Size = New-Object System.Drawing.Size(198, 16)
$shadeLbl.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#4A4A52')
$shadeLbl.Font = New-Object System.Drawing.Font("Segoe UI", 8.5)
$shadeLbl.Add_MouseDown($dragHandler)
$form.Controls.Add($shadeLbl)

$hexLbl = New-Object System.Windows.Forms.Label
$hexLbl.Text = ""
$hexLbl.Location = New-Object System.Drawing.Point(72, 76)
$hexLbl.Size = New-Object System.Drawing.Size(198, 16)
$hexLbl.Font = New-Object System.Drawing.Font("Consolas", 8.5)
$hexLbl.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#71717A')
$hexLbl.Add_MouseDown($dragHandler)
$form.Controls.Add($hexLbl)

# Bottom action buttons
$pickBtn = New-Object System.Windows.Forms.Button
$pickBtn.Text = "Pick Color"
$pickBtn.Location = New-Object System.Drawing.Point(14, 102)
$pickBtn.Size = New-Object System.Drawing.Size(102, 34)
$pickBtn.FlatStyle = 'Flat'
$pickBtn.FlatAppearance.BorderSize = 0
$pickBtn.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#111113')
$pickBtn.ForeColor = [System.Drawing.Color]::White
$pickBtn.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
$form.Controls.Add($pickBtn)

$speakBtn = New-Object System.Windows.Forms.Button
$speakBtn.Text = "Speak"
$speakBtn.Location = New-Object System.Drawing.Point(124, 102)
$speakBtn.Size = New-Object System.Drawing.Size(72, 34)
$speakBtn.FlatStyle = 'Flat'
$speakBtn.FlatAppearance.BorderColor = [System.Drawing.ColorTranslator]::FromHtml('#D4D4D8')
$speakBtn.BackColor = [System.Drawing.Color]::White
$speakBtn.Font = New-Object System.Drawing.Font("Segoe UI", 8.5, [System.Drawing.FontStyle]::Bold)
$speakBtn.Enabled = $false
$form.Controls.Add($speakBtn)

$copyBtn = New-Object System.Windows.Forms.Button
$copyBtn.Text = "Copy"
$copyBtn.Location = New-Object System.Drawing.Point(202, 102)
$copyBtn.Size = New-Object System.Drawing.Size(68, 34)
$copyBtn.FlatStyle = 'Flat'
$copyBtn.FlatAppearance.BorderColor = [System.Drawing.ColorTranslator]::FromHtml('#D4D4D8')
$copyBtn.BackColor = [System.Drawing.Color]::White
$copyBtn.Font = New-Object System.Drawing.Font("Segoe UI", 8.5, [System.Drawing.FontStyle]::Bold)
$copyBtn.Enabled = $false
$form.Controls.Add($copyBtn)

$script:lastResult = $null

# Freeze screen into a full-screen overlay so user can pick any pixel cleanly
$pickBtn.Add_Click({
    $form.Hide()
    Start-Sleep -Milliseconds 120

    $bounds = [System.Windows.Forms.SystemInformation]::VirtualScreen
    $bmp = New-Object System.Drawing.Bitmap($bounds.Width, $bounds.Height)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.CopyFromScreen($bounds.Left, $bounds.Top, 0, 0, $bounds.Size)
    $g.Dispose()

    $overlay = New-Object System.Windows.Forms.Form
    $overlay.FormBorderStyle = 'None'
    $overlay.StartPosition = 'Manual'
    $overlay.Location = New-Object System.Drawing.Point($bounds.Left, $bounds.Top)
    $overlay.Size = $bounds.Size
    $overlay.TopMost = $true
    $overlay.Cursor = [System.Windows.Forms.Cursors]::Cross
    $overlay.BackgroundImage = $bmp
    $overlay.ShowInTaskbar = $false

    $overlay.Add_MouseClick({
        param($s, $e)
        if ($e.Button -eq [System.Windows.Forms.MouseButtons]::Left) {
            $col = $bmp.GetPixel($e.X, $e.Y)
            $res = Identify-Color $col
            $script:lastResult = $res
            $swatch.BackColor = $col
            $familyLbl.Text = $res.Family
            $shadeLbl.Text = "Shade: $($res.Shade)"
            $hexLbl.Text = $res.Hex
            $speakBtn.Enabled = $true
            $copyBtn.Enabled = $true
            $copyBtn.Text = "Copy"
        }
        $overlay.Close()
    })

    $overlay.Add_KeyDown({
        param($s, $e)
        if ($e.KeyCode -eq [System.Windows.Forms.Keys]::Escape) {
            $overlay.Close()
        }
    })

    [void]$overlay.ShowDialog()
    $bmp.Dispose()
    $form.Show()
    $form.Activate()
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
