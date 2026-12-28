Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Speech

$cs = @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
using System.Windows.Forms;

public class BarHelper {
    [DllImport("user32.dll")]
    public static extern bool ReleaseCapture();

    [DllImport("user32.dll")]
    public static extern int SendMessage(IntPtr hWnd, int Msg, int wParam, int lParam);

    [DllImport("user32.dll")]
    public static extern short GetAsyncKeyState(int vKey);

    [DllImport("user32.dll")]
    public static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);

    [DllImport("user32.dll")]
    public static extern bool UnregisterHotKey(IntPtr hWnd, int id);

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

    public static Color GetPixelAt(Point p) {
        using (Bitmap bmp = new Bitmap(1, 1)) {
            using (Graphics g = Graphics.FromImage(bmp)) {
                g.CopyFromScreen(p.X, p.Y, 0, 0, new Size(1, 1));
            }
            return bmp.GetPixel(0, 0);
        }
    }
}

public class HotkeyForm : Form {
    public event Action HotkeyPressed;
    protected override void WndProc(ref Message m) {
        if (m.Msg == 0x0312 && m.WParam.ToInt32() == 1) {
            if (HotkeyPressed != null) HotkeyPressed();
        }
        base.WndProc(ref m);
    }
}
"@
Add-Type -TypeDefinition $cs -ReferencedAssemblies System.Drawing, System.Windows.Forms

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
    return @{ Shade = $best[0]; Family = $best[1]; Hex = $hex; Color = $c }
}

$speech = New-Object System.Speech.Synthesis.SpeechSynthesizer

$w = 480
$h = 72
$form = New-Object HotkeyForm
$form.Text = "Warna Apa"
$form.Size = New-Object System.Drawing.Size($w, $h)
$form.TopMost = $true
$form.FormBorderStyle = 'None'
$form.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#FFFDF9')
$form.StartPosition = 'Manual'
$screen = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$form.Location = New-Object System.Drawing.Point([int](($screen.Width - $w) / 2), 12)
$form.Region = [BarHelper]::CreateRoundedRegion($w, $h, 12)

$dragHandler = {
    if ($_.Button -eq [System.Windows.Forms.MouseButtons]::Left) {
        [BarHelper]::DragWindow($form.Handle)
    }
}
$form.Add_MouseDown($dragHandler)

$swatch = New-Object System.Windows.Forms.Panel
$swatch.Location = New-Object System.Drawing.Point(10, 10)
$swatch.Size = New-Object System.Drawing.Size(24, 24)
$swatch.BorderStyle = 'FixedSingle'
$swatch.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#F4F4F5')
$form.Controls.Add($swatch)

$msgLbl = New-Object System.Windows.Forms.Label
$msgLbl.Text = "Ctrl+Shift+C or Pick to sample"
$msgLbl.Location = New-Object System.Drawing.Point(42, 12)
$msgLbl.Size = New-Object System.Drawing.Size(208, 20)
$msgLbl.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
$msgLbl.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#111113')
$msgLbl.Add_MouseDown($dragHandler)
$form.Controls.Add($msgLbl)

$pickBtn = New-Object System.Windows.Forms.Button
$pickBtn.Text = "Pick"
$pickBtn.Location = New-Object System.Drawing.Point(254, 8)
$pickBtn.Size = New-Object System.Drawing.Size(54, 28)
$pickBtn.FlatStyle = 'Flat'
$pickBtn.FlatAppearance.BorderSize = 0
$pickBtn.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#111113')
$pickBtn.ForeColor = [System.Drawing.Color]::White
$pickBtn.Font = New-Object System.Drawing.Font("Segoe UI", 8.5, [System.Drawing.FontStyle]::Bold)
$form.Controls.Add($pickBtn)

$speakBtn = New-Object System.Windows.Forms.Button
$speakBtn.Text = "Speak"
$speakBtn.Location = New-Object System.Drawing.Point(312, 8)
$speakBtn.Size = New-Object System.Drawing.Size(54, 28)
$speakBtn.FlatStyle = 'Flat'
$speakBtn.FlatAppearance.BorderColor = [System.Drawing.ColorTranslator]::FromHtml('#D4D4D8')
$speakBtn.BackColor = [System.Drawing.Color]::White
$speakBtn.Font = New-Object System.Drawing.Font("Segoe UI", 8, [System.Drawing.FontStyle]::Bold)
$speakBtn.Enabled = $false
$form.Controls.Add($speakBtn)

$copyBtn = New-Object System.Windows.Forms.Button
$copyBtn.Text = "Copy"
$copyBtn.Location = New-Object System.Drawing.Point(370, 8)
$copyBtn.Size = New-Object System.Drawing.Size(48, 28)
$copyBtn.FlatStyle = 'Flat'
$copyBtn.FlatAppearance.BorderColor = [System.Drawing.ColorTranslator]::FromHtml('#D4D4D8')
$copyBtn.BackColor = [System.Drawing.Color]::White
$copyBtn.Font = New-Object System.Drawing.Font("Segoe UI", 8, [System.Drawing.FontStyle]::Bold)
$copyBtn.Enabled = $false
$form.Controls.Add($copyBtn)

$minBtn = New-Object System.Windows.Forms.Button
$minBtn.Text = [char]0x2014
$minBtn.Location = New-Object System.Drawing.Point(424, 9)
$minBtn.Size = New-Object System.Drawing.Size(24, 26)
$minBtn.FlatStyle = 'Flat'
$minBtn.FlatAppearance.BorderSize = 0
$minBtn.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#52525B')
$minBtn.Font = New-Object System.Drawing.Font("Segoe UI", 8.5, [System.Drawing.FontStyle]::Bold)
$minBtn.Add_Click({ $form.WindowState = 'Minimized' })
$form.Controls.Add($minBtn)

$closeBtn = New-Object System.Windows.Forms.Button
$closeBtn.Text = [char]0x2715
$closeBtn.Location = New-Object System.Drawing.Point(450, 9)
$closeBtn.Size = New-Object System.Drawing.Size(24, 26)
$closeBtn.FlatStyle = 'Flat'
$closeBtn.FlatAppearance.BorderSize = 0
$closeBtn.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#52525B')
$closeBtn.Font = New-Object System.Drawing.Font("Segoe UI", 8.5, [System.Drawing.FontStyle]::Bold)
$closeBtn.Add_Click({ $form.Close() })
$form.Controls.Add($closeBtn)

# Recent color history strip
$recentLbl = New-Object System.Windows.Forms.Label
$recentLbl.Text = "Recent:"
$recentLbl.Location = New-Object System.Drawing.Point(10, 44)
$recentLbl.Size = New-Object System.Drawing.Size(48, 18)
$recentLbl.Font = New-Object System.Drawing.Font("Segoe UI", 8, [System.Drawing.FontStyle]::Bold)
$recentLbl.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#71717A')
$recentLbl.Add_MouseDown($dragHandler)
$form.Controls.Add($recentLbl)

$historyPanel = New-Object System.Windows.Forms.FlowLayoutPanel
$historyPanel.Location = New-Object System.Drawing.Point(60, 42)
$historyPanel.Size = New-Object System.Drawing.Size(408, 24)
$historyPanel.BackColor = [System.Drawing.Color]::Transparent
$form.Controls.Add($historyPanel)

$script:lastResult = $null
$script:picking = $false
$script:history = New-Object System.Collections.ArrayList

function Select-Reading($res) {
    $script:lastResult = $res
    $swatch.BackColor = $res.Color
    $msgLbl.Text = "$($res.Family) ($($res.Shade)) $($res.Hex)"
    $speakBtn.Enabled = $true
    $copyBtn.Enabled = $true
    $copyBtn.Text = "Copy"
}

function Render-History {
    $historyPanel.Controls.Clear()
    foreach ($item in $script:history) {
        $btn = New-Object System.Windows.Forms.Button
        $btn.Size = New-Object System.Drawing.Size(20, 20)
        $btn.Margin = New-Object System.Windows.Forms.Padding(0, 0, 5, 0)
        $btn.FlatStyle = 'Flat'
        $btn.FlatAppearance.BorderColor = [System.Drawing.ColorTranslator]::FromHtml('#111113')
        $btn.BackColor = $item.Color
        $btn.Tag = $item
        $btn.Add_Click({
            param($s, $e)
            Select-Reading $s.Tag
        })
        $historyPanel.Controls.Add($btn)
    }
}

function Start-Pick {
    if ($script:picking) { return }
    $script:picking = $true
    $pickBtn.Text = "..."
    $msgLbl.Text = "Click any pixel on screen..."
    Start-Sleep -Milliseconds 180
    $timer.Start()
}

$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 25
$timer.Add_Tick({
    if (-not $script:picking) { return }
    if (([BarHelper]::GetAsyncKeyState(0x01) -band 0x8000) -ne 0) {
        $script:picking = $false
        $timer.Stop()
        $pos = [System.Windows.Forms.Cursor]::Position
        $col = [BarHelper]::GetPixelAt($pos)
        $res = Identify-Color $col
        Select-Reading $res
        $pickBtn.Text = "Pick"

        # Add to recent history (max 10, deduplicated by Hex)
        $existing = $script:history | Where-Object { $_.Hex -eq $res.Hex }
        if ($existing) { $script:history.Remove($existing) }
        $script:history.Insert(0, $res)
        if ($script:history.Count -gt 10) { $script:history.RemoveAt(10) }
        Render-History
    }
})

$pickBtn.Add_Click({ Start-Pick })

$speakBtn.Add_Click({
    if ($script:lastResult) {
        $speech.SpeakAsyncCancelAll()
        $speech.SpeakAsync("$($script:lastResult.Family), $($script:lastResult.Shade) shade.") | Out-Null
    }
})

$copyBtn.Add_Click({
    if ($script:lastResult) {
        [System.Windows.Forms.Clipboard]::SetText($script:lastResult.Hex)
        $copyBtn.Text = "Ok!"
    }
})

# Register Ctrl+Shift+C (MOD_CONTROL=0x0002, MOD_SHIFT=0x0004, VK_C=0x43)
$form.Add_Shown({
    [BarHelper]::RegisterHotKey($form.Handle, 1, 0x0006, 0x43) | Out-Null
})
$form.add_HotkeyPressed({
    if ($form.WindowState -eq 'Minimized') { $form.WindowState = 'Normal' }
    Start-Pick
})
$form.Add_FormClosing({
    [BarHelper]::UnregisterHotKey($form.Handle, 1) | Out-Null
})

[void]$form.ShowDialog()
