using System;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("LC100 刷题")]
[assembly: AssemblyProduct("LC100 ACM")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Launcher
{
    private const string Site = "https://139.129.50.102:80/";
    private const string BrowserChoice =
        @"HKEY_CURRENT_USER\Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice";

    [STAThread]
    private static void Main()
    {
        string preferred = Registry.GetValue(BrowserChoice, "ProgId", "") as string ?? "";
        string[] browsers = preferred.StartsWith("Chrome", StringComparison.OrdinalIgnoreCase)
            ? new[] { "chrome.exe", "msedge.exe" }
            : new[] { "msedge.exe", "chrome.exe" };

        foreach (string browser in browsers)
        {
            string path = RegisteredBrowser(browser);
            if (path == null) continue;
            try
            {
                Process.Start(new ProcessStartInfo(path, "--app=" + Site) { UseShellExecute = false });
                return;
            }
            catch (Win32Exception) { /* Try the other installed browser. */ }
        }

        try
        {
            Process.Start(new ProcessStartInfo(Site) { UseShellExecute = true });
        }
        catch (Win32Exception)
        {
            MessageBox.Show("请用浏览器打开 " + Site, "LC100 刷题", MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
    }

    private static string RegisteredBrowser(string name)
    {
        foreach (string hive in new[] { "HKEY_CURRENT_USER", "HKEY_LOCAL_MACHINE" })
        {
            string key = hive + @"\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + name;
            string path = Registry.GetValue(key, "", null) as string;
            if (path == null) continue;
            path = path.Trim('"');
            if (Path.IsPathRooted(path) && File.Exists(path)) return path;
        }
        return null;
    }
}
