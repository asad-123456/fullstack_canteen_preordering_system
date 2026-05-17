import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Download, 
  TrendingUp, 
  Package, 
  Users,
  AlertCircle
} from 'lucide-react';
import { api } from '@/lib/api';

function AdminReports() {
  const reports = [
    {
      title: 'Sales Report',
      description: 'Complete record of all student orders, including dates, items, and total amounts.',
      icon: TrendingUp,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/20',
      action: () => api.downloadSalesReport()
    },
    {
      title: 'Inventory Report',
      description: 'Full list of menu items with their current pricing, availability, and popularity status.',
      icon: Package,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-950/20',
      action: () => api.downloadInventoryReport()
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Report Generation
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1 font-light">
          Download detailed system reports in CSV format for offline analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => (
          <Card key={report.title} className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
            <CardHeader className="flex flex-row items-start gap-4 pb-4">
              <div className={`p-3 rounded-2xl ${report.bgColor} ${report.color}`}>
                <report.icon size={24} />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold">{report.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">{report.description}</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={report.action}
                className="w-full bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900 py-6 rounded-xl font-bold gap-2 shadow-lg hover:opacity-90 transition-opacity"
              >
                <Download size={18} /> Download CSV
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 border-dashed">
        <CardContent className="p-6 flex items-start gap-4">
          <AlertCircle className="text-zinc-400 shrink-0" size={20} />
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Note: Reports are generated in real-time from the live database. Large reports may take a few moments to process. These files can be opened in Microsoft Excel, Google Sheets, or any text editor.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default AdminReports;
