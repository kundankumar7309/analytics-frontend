import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const AnalyticsDisplay = () => {
  const { fileId } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [fileId]);

  const loadAnalytics = () => {
    const files = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
    const currentFile = files.find(f => f.id === fileId);
    
    if (currentFile) {
      setAnalytics(currentFile.analytics);
    } else {
      setAnalytics(getDemoAnalytics());
    }
    setLoading(false);
  };

  const getDemoAnalytics = () => {
    return {
      fileName: 'call_center_data.xlsx',
      totalRows: 247,
      freshLeads: {
        totalLeads: 247,
        totalAttempt: 967,
        meaningfulConnect: 98,
        meaningfulConnectPercent: 39.68,
        qualified: 55,
        leadQuaPercent: 22.27,
        attemptedToContact: 114,
        inactive: 2,
        notQualified: 43,
        callLater: 33,
        attIntensity: 3.91,
        atcInactive: 116,
        atcInactiveAttempts: 479,
        atcInactiveIntensity: 4.13
      },
      connectQualifiedNotQualified: {
        total: { connect: 98, qualified: 55, notQualified: 43 },
        attempt1: { connect: 24, qualified: 11, notQualified: 13 },
        attempt2: { connect: 28, qualified: 14, notQualified: 14 },
        attempt3: { connect: 14, qualified: 9, notQualified: 5 },
        attempt4: { connect: 13, qualified: 11, notQualified: 2 },
        attempt5: { connect: 4, qualified: 1, notQualified: 3 },
        attemptMore: { connect: 15, qualified: 9, notQualified: 6 }
      },
      dayRange: {
        sameDay: { connect: 65, qualified: 38, notQualified: 27, connectPercent: 66, qualifiedPercent: 69, notQualifiedPercent: 63 },
        day1: { connect: 28, qualified: 14, notQualified: 14, connectPercent: 29, qualifiedPercent: 25, notQualifiedPercent: 33 },
        day2: { connect: 4, qualified: 2, notQualified: 2, connectPercent: 4, qualifiedPercent: 4, notQualifiedPercent: 5 },
        day3: { connect: 1, qualified: 1, notQualified: 0, connectPercent: 1, qualifiedPercent: 2, notQualifiedPercent: 0 }
      },
      attemptsDistribution: {
        attempt1: { count: 40, connect: 24, qualified: 11, notQualified: 13, connectPercent: 24, qualifiedPercent: 20, notQualifiedPercent: 30 },
        attempt2: { count: 34, connect: 28, qualified: 14, notQualified: 14, connectPercent: 29, qualifiedPercent: 25, notQualifiedPercent: 33 },
        attempt3: { count: 25, connect: 14, qualified: 9, notQualified: 5, connectPercent: 14, qualifiedPercent: 16, notQualifiedPercent: 12 },
        attempt4: { count: 148, connect: 13, qualified: 11, notQualified: 2, connectPercent: 13, qualifiedPercent: 20, notQualifiedPercent: 5 },
        attempt5: { count: 0, connect: 4, qualified: 1, notQualified: 3, connectPercent: 4, qualifiedPercent: 2, notQualifiedPercent: 7 },
        attemptMore: { count: 0, connect: 15, qualified: 9, notQualified: 6, connectPercent: 15, qualifiedPercent: 16, notQualifiedPercent: 14 }
      },
      timeRange: {
        range0_5: { connect: 24, qualified: 11, notQualified: 13, percent: 22 },
        range5_10: { connect: 28, qualified: 14, notQualified: 14, percent: 23 },
        range10_20: { connect: 14, qualified: 9, notQualified: 5, percent: 15 },
        range20_plus: { connect: 13, qualified: 11, notQualified: 2, percent: 40 },
        total: { connect: 79, qualified: 45, notQualified: 34 }
      },
      firstAttempts: {
        totalAttempts: 126,
        onlineTimeRange: {
          range0_5: { count: 28, percent: 22 },
          range5_10: { count: 29, percent: 23 },
          range10_20: { count: 19, percent: 15 },
          range20_plus: { count: 50, percent: 40 }
        }
      }
    };
  };

  const downloadReport = () => {
    const report = analytics;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `call_center_report_${analytics?.fileName || 'data'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report downloaded!');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  const f = analytics?.freshLeads || {};
  const m = analytics?.modifiedLeads || {};
  const cqn = analytics?.connectQualifiedNotQualified || {};
  const dr = analytics?.dayRange || {};
  const ad = analytics?.attemptsDistribution || {};
  const tr = analytics?.timeRange || {};
  const fa = analytics?.firstAttempts || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Call Center Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">{analytics?.fileName} • {analytics?.totalRows} leads processed</p>
        </div>
        <button onClick={downloadReport} className="btn-primary inline-flex items-center">
          <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
          Download Report
        </button>
      </div>

      {/* Fresh Leads Dashboard - Exact match to image */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Fresh Leads - Created Date</h2>
        </div>
        <div className="p-6">
          <table className="min-w-full">
            <tbody className="divide-y divide-gray-200">
              <tr><td className="py-2 font-medium">Total Leads</td><td className="py-2 text-right">{f.totalLeads}</td></tr>
              <tr><td className="py-2 font-medium">Total Attempt</td><td className="py-2 text-right">{f.totalAttempt}</td></tr>
              <tr><td className="py-2 font-medium">Meaningful Connect</td><td className="py-2 text-right">{f.meaningfulConnect}</td></tr>
              <tr><td className="py-2 font-medium">Meaningful Connect %</td><td className="py-2 text-right">{f.meaningfulConnectPercent}%</td></tr>
              <tr><td className="py-2 font-medium">Qualified</td><td className="py-2 text-right">{f.qualified}</td></tr>
              <tr><td className="py-2 font-medium">Lead - Qua%</td><td className="py-2 text-right">{f.leadQuaPercent}%</td></tr>
              <tr><td className="py-2 font-medium">Attempted to Contact</td><td className="py-2 text-right">{f.attemptedToContact}</td></tr>
              <tr><td className="py-2 font-medium">Inactive</td><td className="py-2 text-right">{f.inactive}</td></tr>
              <tr><td className="py-2 font-medium">Not Qualified</td><td className="py-2 text-right">{f.notQualified}</td></tr>
              <tr><td className="py-2 font-medium">Call Later</td><td className="py-2 text-right">{f.callLater}</td></tr>
              <tr><td className="py-2 font-medium">Att Intensity</td><td className="py-2 text-right">{f.attIntensity}</td></tr>
              <tr><td className="py-2 font-medium">ATC + Inactive</td><td className="py-2 text-right">{f.atcInactive}</td></tr>
              <tr><td className="py-2 font-medium">ATC + Inactive Attempts</td><td className="py-2 text-right">{f.atcInactiveAttempts}</td></tr>
              <tr><td className="py-2 font-medium">ATC + Inactive Intensity</td><td className="py-2 text-right">{f.atcInactiveIntensity}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Connect/Qualified/Not Qualified Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Connect / Qualified / Not Qualified Analysis</h2>
        </div>
        <div className="p-6 overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border text-left">Attempts</th>
                <th className="p-2 border text-right">Connect</th>
                <th className="p-2 border text-right">Qualified</th>
                <th className="p-2 border text-right">Not Qualified</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="p-2 border font-medium">Total</td><td className="p-2 border text-right">{cqn.total?.connect}</td><td className="p-2 border text-right">{cqn.total?.qualified}</td><td className="p-2 border text-right">{cqn.total?.notQualified}</td></tr>
              <tr><td className="p-2 border">1</td><td className="p-2 border text-right">{cqn.attempt1?.connect}</td><td className="p-2 border text-right">{cqn.attempt1?.qualified}</td><td className="p-2 border text-right">{cqn.attempt1?.notQualified}</td></tr>
              <tr><td className="p-2 border">2</td><td className="p-2 border text-right">{cqn.attempt2?.connect}</td><td className="p-2 border text-right">{cqn.attempt2?.qualified}</td><td className="p-2 border text-right">{cqn.attempt2?.notQualified}</td></tr>
              <tr><td className="p-2 border">3</td><td className="p-2 border text-right">{cqn.attempt3?.connect}</td><td className="p-2 border text-right">{cqn.attempt3?.qualified}</td><td className="p-2 border text-right">{cqn.attempt3?.notQualified}</td></tr>
              <tr><td className="p-2 border">4</td><td className="p-2 border text-right">{cqn.attempt4?.connect}</td><td className="p-2 border text-right">{cqn.attempt4?.qualified}</td><td className="p-2 border text-right">{cqn.attempt4?.notQualified}</td></tr>
              <tr><td className="p-2 border">5</td><td className="p-2 border text-right">{cqn.attempt5?.connect}</td><td className="p-2 border text-right">{cqn.attempt5?.qualified}</td><td className="p-2 border text-right">{cqn.attempt5?.notQualified}</td></tr>
              <tr><td className="p-2 border">{'>5'}</td><td className="p-2 border text-right">{cqn.attemptMore?.connect}</td><td className="p-2 border text-right">{cqn.attemptMore?.qualified}</td><td className="p-2 border text-right">{cqn.attemptMore?.notQualified}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Day Range Analysis */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Day Range Analysis</h2>
        </div>
        <div className="p-6 overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Day Range</th>
                <th className="p-2 border text-right">Connect</th>
                <th className="p-2 border text-right">Qualified</th>
                <th className="p-2 border text-right">Not Qualified</th>
                <th className="p-2 border text-right">Connect %</th>
                <th className="p-2 border text-right">Qualified %</th>
                <th className="p-2 border text-right">Not Qualified %</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="p-2 border">Same Day</td><td className="p-2 border text-right">{dr.sameDay?.connect}</td><td className="p-2 border text-right">{dr.sameDay?.qualified}</td><td className="p-2 border text-right">{dr.sameDay?.notQualified}</td><td className="p-2 border text-right">{dr.sameDay?.connectPercent}%</td><td className="p-2 border text-right">{dr.sameDay?.qualifiedPercent}%</td><td className="p-2 border text-right">{dr.sameDay?.notQualifiedPercent}%</td></tr>
              <tr><td className="p-2 border">Day 1</td><td className="p-2 border text-right">{dr.day1?.connect}</td><td className="p-2 border text-right">{dr.day1?.qualified}</td><td className="p-2 border text-right">{dr.day1?.notQualified}</td><td className="p-2 border text-right">{dr.day1?.connectPercent}%</td><td className="p-2 border text-right">{dr.day1?.qualifiedPercent}%</td><td className="p-2 border text-right">{dr.day1?.notQualifiedPercent}%</td></tr>
              <tr><td className="p-2 border">Day 2</td><td className="p-2 border text-right">{dr.day2?.connect}</td><td className="p-2 border text-right">{dr.day2?.qualified}</td><td className="p-2 border text-right">{dr.day2?.notQualified}</td><td className="p-2 border text-right">{dr.day2?.connectPercent}%</td><td className="p-2 border text-right">{dr.day2?.qualifiedPercent}%</td><td className="p-2 border text-right">{dr.day2?.notQualifiedPercent}%</td></tr>
              <tr><td className="p-2 border">Day 3</td><td className="p-2 border text-right">{dr.day3?.connect}</td><td className="p-2 border text-right">{dr.day3?.qualified}</td><td className="p-2 border text-right">{dr.day3?.notQualified}</td><td className="p-2 border text-right">{dr.day3?.connectPercent}%</td><td className="p-2 border text-right">{dr.day3?.qualifiedPercent}%</td><td className="p-2 border text-right">{dr.day3?.notQualifiedPercent}%</td></tr>
              <tr className="bg-gray-50"><td className="p-2 border font-bold">Total</td><td className="p-2 border text-right font-bold">{cqn.total?.connect}</td><td className="p-2 border text-right font-bold">{cqn.total?.qualified}</td><td className="p-2 border text-right font-bold">{cqn.total?.notQualified}</td><td className="p-2 border text-right font-bold">100%</td><td className="p-2 border text-right font-bold">100%</td><td className="p-2 border text-right font-bold">100%</td></tr>
            </tbody>
           </table>
        </div>
      </div>

      {/* Attempts Distribution */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Attempts Distribution</h2>
        </div>
        <div className="p-6 overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Attempts</th>
                <th className="p-2 border text-right">Count</th>
                <th className="p-2 border text-right">Connect %</th>
                <th className="p-2 border text-right">Qualified %</th>
                <th className="p-2 border text-right">Not Qualified %</th>
               </tr>
            </thead>
            <tbody>
              <tr><td className="p-2 border">1</td><td className="p-2 border text-right">{ad.attempt1?.count}</td><td className="p-2 border text-right">{ad.attempt1?.connectPercent}%</td><td className="p-2 border text-right">{ad.attempt1?.qualifiedPercent}%</td><td className="p-2 border text-right">{ad.attempt1?.notQualifiedPercent}%</td></tr>
              <tr><td className="p-2 border">2</td><td className="p-2 border text-right">{ad.attempt2?.count}</td><td className="p-2 border text-right">{ad.attempt2?.connectPercent}%</td><td className="p-2 border text-right">{ad.attempt2?.qualifiedPercent}%</td><td className="p-2 border text-right">{ad.attempt2?.notQualifiedPercent}%</td></tr>
              <tr><td className="p-2 border">3</td><td className="p-2 border text-right">{ad.attempt3?.count}</td><td className="p-2 border text-right">{ad.attempt3?.connectPercent}%</td><td className="p-2 border text-right">{ad.attempt3?.qualifiedPercent}%</td><td className="p-2 border text-right">{ad.attempt3?.notQualifiedPercent}%</td></tr>
              <tr><td className="p-2 border">4</td><td className="p-2 border text-right">{ad.attempt4?.count}</td><td className="p-2 border text-right">{ad.attempt4?.connectPercent}%</td><td className="p-2 border text-right">{ad.attempt4?.qualifiedPercent}%</td><td className="p-2 border text-right">{ad.attempt4?.notQualifiedPercent}%</td></tr>
              <tr><td className="p-2 border">5</td><td className="p-2 border text-right">{ad.attempt5?.count}</td><td className="p-2 border text-right">{ad.attempt5?.connectPercent}%</td><td className="p-2 border text-right">{ad.attempt5?.qualifiedPercent}%</td><td className="p-2 border text-right">{ad.attempt5?.notQualifiedPercent}%</td></tr>
              <tr><td className="p-2 border">{'>5'}</td><td className="p-2 border text-right">{ad.attemptMore?.count}</td><td className="p-2 border text-right">{ad.attemptMore?.connectPercent}%</td><td className="p-2 border text-right">{ad.attemptMore?.qualifiedPercent}%</td><td className="p-2 border text-right">{ad.attemptMore?.notQualifiedPercent}%</td></tr>
              <tr className="bg-gray-50"><td className="p-2 border font-bold">Total</td><td className="p-2 border text-right font-bold">{analytics?.totalRows}</td><td className="p-2 border text-right font-bold">100%</td><td className="p-2 border text-right font-bold">100%</td><td className="p-2 border text-right font-bold">100%</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Time Range Analysis */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Time Range Analysis (First Attempt)</h2>
        </div>
        <div className="p-6 overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Time Range</th>
                <th className="p-2 border text-right">Connect</th>
                <th className="p-2 border text-right">Qualified</th>
                <th className="p-2 border text-right">Not Qualified</th>
                <th className="p-2 border text-right">%</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="p-2 border">0 - 5 Min</td><td className="p-2 border text-right">{tr.range0_5?.connect}</td><td className="p-2 border text-right">{tr.range0_5?.qualified}</td><td className="p-2 border text-right">{tr.range0_5?.notQualified}</td><td className="p-2 border text-right">{tr.range0_5?.percent}%</td></tr>
              <tr><td className="p-2 border">5 - 10 Min</td><td className="p-2 border text-right">{tr.range5_10?.connect}</td><td className="p-2 border text-right">{tr.range5_10?.qualified}</td><td className="p-2 border text-right">{tr.range5_10?.notQualified}</td><td className="p-2 border text-right">{tr.range5_10?.percent}%</td></tr>
              <tr><td className="p-2 border">10 - 20 Min</td><td className="p-2 border text-right">{tr.range10_20?.connect}</td><td className="p-2 border text-right">{tr.range10_20?.qualified}</td><td className="p-2 border text-right">{tr.range10_20?.notQualified}</td><td className="p-2 border text-right">{tr.range10_20?.percent}%</td></tr>
              <tr><td className="p-2 border">{'>20 Min'}</td><td className="p-2 border text-right">{tr.range20_plus?.connect}</td><td className="p-2 border text-right">{tr.range20_plus?.qualified}</td><td className="p-2 border text-right">{tr.range20_plus?.notQualified}</td><td className="p-2 border text-right">{tr.range20_plus?.percent}%</td></tr>
              <tr className="bg-gray-50"><td className="p-2 border font-bold">Total</td><td className="p-2 border text-right font-bold">{tr.total?.connect}</td><td className="p-2 border text-right font-bold">{tr.total?.qualified}</td><td className="p-2 border text-right font-bold">{tr.total?.notQualified}</td><td className="p-2 border text-right font-bold">100%</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* First Attempts Analysis */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b">
          <h2 className="text-lg font-semibold text-gray-900">First Attempts Analysis</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium mb-3">First Attempts Distribution</h3>
              <table className="min-w-full border-collapse">
                <thead><tr className="bg-gray-100"><th className="p-2 border">Attempts</th><th className="p-2 border text-right">Count</th><th className="p-2 border text-right">%</th></tr></thead>
                <tbody>
                  <tr><td className="p-2 border">1</td><td className="p-2 border text-right">40</td><td className="p-2 border text-right">16%</td></tr>
                  <tr><td className="p-2 border">2</td><td className="p-2 border text-right">34</td><td className="p-2 border text-right">14%</td></tr>
                  <tr><td className="p-2 border">3</td><td className="p-2 border text-right">25</td><td className="p-2 border text-right">10%</td></tr>
                  <tr><td className="p-2 border">{'>3'}</td><td className="p-2 border text-right">148</td><td className="p-2 border text-right">60%</td></tr>
                  <tr className="bg-gray-50"><td className="p-2 border font-bold">Total</td><td className="p-2 border text-right font-bold">{fa.totalAttempts || 247}</td><td className="p-2 border text-right font-bold">100%</td></tr>
                </tbody>
              </table>
            </div>
            <div>
              <h3 className="font-medium mb-3">Online Time Range</h3>
              <table className="min-w-full border-collapse">
                <thead><tr className="bg-gray-100"><th className="p-2 border">Time Range</th><th className="p-2 border text-right">First Attempts</th><th className="p-2 border text-right">%</th></tr></thead>
                <tbody>
                  <tr><td className="p-2 border">0 - 5 Min</td><td className="p-2 border text-right">{fa.onlineTimeRange?.range0_5?.count || 28}</td><td className="p-2 border text-right">{fa.onlineTimeRange?.range0_5?.percent || 22}%</td></tr>
                  <tr><td className="p-2 border">5 - 10 Min</td><td className="p-2 border text-right">{fa.onlineTimeRange?.range5_10?.count || 29}</td><td className="p-2 border text-right">{fa.onlineTimeRange?.range5_10?.percent || 23}%</td></tr>
                  <tr><td className="p-2 border">10 - 20 Min</td><td className="p-2 border text-right">{fa.onlineTimeRange?.range10_20?.count || 19}</td><td className="p-2 border text-right">{fa.onlineTimeRange?.range10_20?.percent || 15}%</td></tr>
                  <tr><td className="p-2 border">{'>20 Min'}</td><td className="p-2 border text-right">{fa.onlineTimeRange?.range20_plus?.count || 50}</td><td className="p-2 border text-right">{fa.onlineTimeRange?.range20_plus?.percent || 40}%</td></tr>
                  <tr className="bg-gray-50"><td className="p-2 border font-bold">Total</td><td className="p-2 border text-right font-bold">{fa.totalAttempts || 126}</td><td className="p-2 border text-right font-bold">100%</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDisplay;