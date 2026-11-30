import Document from '../models/Document.js';
import Tender from '../models/Tender.js';
import ActivityLog from '../models/ActivityLog.js';
import { accessibleTenderIds, tenderScope } from '../utils/access.js';
import { addDays, daysLeft, urgencyOf } from '../utils/urgency.js';

const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));

// GET /api/dashboard/stats - every number on the dashboard from two aggregations
export async function getStats(req, res) {
  const ids = await accessibleTenderIds(req.user);
  const docMatch = ids ? { tender: { $in: ids } } : {};
  const today = addDays(0);
  const nextWeek = addDays(8);
  const open = { status: { $ne: 'Approved' } };

  const [[docs], [tenders], recent] = await Promise.all([
    Document.aggregate([
      { $match: docMatch },
      {
        $facet: {
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byType: [{ $group: { _id: '$type', count: { $sum: 1 } } }, { $sort: { count: -1 } }],
          overdue: [{ $match: { ...open, deadline: { $lt: today } } }, { $count: 'n' }],
          dueThisWeek: [{ $match: { ...open, deadline: { $gte: today, $lt: nextWeek } } }, { $count: 'n' }],
          upcoming: [
            { $match: { ...open, deadline: { $gte: addDays(-30) } } },
            { $sort: { deadline: 1 } },
            { $limit: 6 },
            { $lookup: { from: 'tenders', localField: 'tender', foreignField: '_id', as: 'tender', pipeline: [{ $project: { title: 1, referenceNo: 1 } }] } },
            { $unwind: '$tender' },
            { $project: { name: 1, type: 1, status: 1, deadline: 1, tender: 1 } }
          ]
        }
      }
    ]),
    Tender.aggregate([
      { $match: tenderScope(req.user) },
      {
        $facet: {
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byCategory: [
            { $group: { _id: '$category', count: { $sum: 1 }, value: { $sum: '$estimatedValue' } } },
            { $sort: { value: -1 } }
          ],
          // Tenders by submission month: last 2 months + next 3
          byMonth: [
            { $match: { submissionDeadline: { $gte: addDays(-62), $lt: addDays(100) } } },
            {
              $group: {
                _id: { y: { $year: '$submissionDeadline' }, m: { $month: '$submissionDeadline' } },
                count: { $sum: 1 },
                value: { $sum: '$estimatedValue' }
              }
            },
            { $sort: { '_id.y': 1, '_id.m': 1 } }
          ],
          pipelineValue: [
            { $match: { status: { $in: ['Draft', 'In Progress', 'Submitted'] } } },
            { $group: { _id: null, value: { $sum: '$estimatedValue' } } }
          ],
          wonValue: [{ $match: { status: 'Won' } }, { $group: { _id: null, value: { $sum: '$estimatedValue' } } }]
        }
      }
    ]),
    ActivityLog.find(ids ? { tender: { $in: ids } } : {})
      .sort({ at: -1 })
      .limit(8)
      .populate('by', 'name')
      .lean()
  ]);

  const tenderStatus = toMap(tenders.byStatus);
  const won = tenderStatus.Won || 0;
  const lost = tenderStatus.Lost || 0;

  res.json({
    cards: {
      activeTenders: (tenderStatus.Draft || 0) + (tenderStatus['In Progress'] || 0),
      submittedTenders: tenderStatus.Submitted || 0,
      dueThisWeek: docs.dueThisWeek[0]?.n || 0,
      overdue: docs.overdue[0]?.n || 0,
      approvedDocs: toMap(docs.byStatus).Approved || 0,
      totalDocs: docs.byStatus.reduce((s, r) => s + r.count, 0),
      pipelineValue: tenders.pipelineValue[0]?.value || 0,
      wonValue: tenders.wonValue[0]?.value || 0,
      winRate: won + lost ? Math.round((won / (won + lost)) * 100) : null
    },
    documentsByStatus: toMap(docs.byStatus),
    documentsByType: docs.byType.map((r) => ({ type: r._id, count: r.count })),
    tendersByStatus: tenderStatus,
    tendersByCategory: tenders.byCategory.map((r) => ({ category: r._id, count: r.count, value: r.value })),
    tendersByMonth: tenders.byMonth.map((r) => ({ year: r._id.y, month: r._id.m, count: r.count, value: r.value })),
    upcoming: docs.upcoming.map((d) => ({ ...d, daysLeft: daysLeft(d.deadline), urgency: urgencyOf(d.deadline, d.status) })),
    recentActivity: recent
  });
}
