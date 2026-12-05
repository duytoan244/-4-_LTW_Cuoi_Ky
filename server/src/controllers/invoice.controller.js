import Invoice from '../models/Invoice.model.js';
import Contract from '../models/Contract.model.js';
import Room from '../models/Room.model.js';


export const createBulkInvoices = async (req, res, next) => {
  try {
    const { month, year, records } = req.body;
    const targetMonth = Number(month);
    const targetYear = Number(year);
    const errors = [];
    const docsToInsert = [];
    const skippedRooms = [];

    for (const row of records) {
      if (row.newElectric < row.oldElectric || row.newWater < row.oldWater) {
        errors.push({ roomId: row.roomId, message: 'Chỉ số mới không được nhỏ hơn chỉ số cũ!' });
        continue;
      }

      const existed = await Invoice.findOne({
        roomId: row.roomId,
        month: targetMonth,
        year: targetYear
      });
      if (existed) {  
        skippedRooms.push(row.roomNumber || row.roomId);
        continue;
      }

      const activeContract = await Contract.findOne({ roomId: row.roomId, status: 'Hiệu lực' });
      if (!activeContract) {
        errors.push({ roomId: row.roomId, message: 'Phòng chưa có hợp đồng hiệu lực!' });
        continue;
      }

      const electricCost = (row.newElectric - row.oldElectric) * row.electricPrice;
      const waterCost = (row.newWater - row.oldWater) * row.waterPrice;
      const totalAmount = row.monthlyRent + electricCost + waterCost + (row.serviceFee || 0);

      docsToInsert.push({
        roomId: row.roomId,
        contractId: activeContract._id,
        tenantId: activeContract.tenantId,
        month: targetMonth,
        year: targetYear,
        oldElectric: Number(row.oldElectric),
        newElectric: Number(row.newElectric),
        electricPrice: Number(row.electricPrice),
        oldWater: Number(row.oldWater),
        newWater: Number(row.newWater),
        waterPrice: Number(row.waterPrice),
        roomRent: Number(row.monthlyRent),
        serviceFee: Number(row.serviceFee || 0),
        totalAmount
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Dữ liệu chỉ số chưa hợp lệ.', errors });
    }

    if (docsToInsert.length === 0) {
      return res.status(400).json({
        message: `Tất cả các phòng đều đã được chốt sổ cho kỳ ${targetMonth}/${targetYear} rồi!`
      });
    }


    const created = await Invoice.insertMany(docsToInsert);
     
    await Promise.all(
      docsToInsert.map((doc) =>
        Room.findByIdAndUpdate(doc.roomId, {
          lastElectricIndex: doc.newElectric,
          lastWaterIndex: doc.newWater
        })
      )
    );

    const msg = skippedRooms.length > 0
      ? `Đã phát hành ${created.length} hóa đơn mới (bỏ qua ${skippedRooms.length} phòng đã chốt sổ trước đó).`
      : `Phát hành thành công ${created.length} hóa đơn.`;

    return res.status(201).json({ message: msg, data: created });
  } catch (error) {
    next(error);
  }
};


export const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('roomId', 'roomNumber')
      .populate('tenantId', 'fullName phone')
      .populate('contractId');
    if (!invoice) return res.status(404).json({ message: 'Không tìm thấy hóa đơn.' });
    
    if (req.user.role === 'tenant') {
      const invoiceTenantId = invoice.tenantId?._id
        ? invoice.tenantId._id.toString()
        : invoice.tenantId?.toString();

      const currentUserId = (req.user.id || req.user._id).toString();

      if (invoiceTenantId !== currentUserId) {
        return res.status(403).json({
          message: 'Bạn không có quyền xem hóa đơn này',
        });
      }
    }

    return res.status(200).json({ data: invoice });
  } catch (error) {
    next(error);
  }
};


export const getDashboardStats = async (req, res, next) => {
  try {
    const [roomStatusSummary, monthlyRevenue, unpaidRooms] = await Promise.all([
      Room.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Invoice.aggregate([
        { $match: { isPaid: true } },
        {
          $group: {
            _id: { month: '$month', year: '$year' },
            invoiceCount: { $sum: 1 },
            totalRevenue: { $sum: '$totalAmount' }
          }
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } }
      ]),
      Invoice.aggregate([
        { $match: { isPaid: false } },
        { $lookup: { from: 'rooms', localField: 'roomId', foreignField: '_id', as: 'room' } },
        { $unwind: '$room' },
        { $lookup: { from: 'users', localField: 'tenantId', foreignField: '_id', as: 'tenant' } },
        { $unwind: '$tenant' },
        {
          $project: {
            roomNumber: '$room.roomNumber',
            tenantName: '$tenant.fullName',
            tenantPhone: '$tenant.phone',
            month: 1,
            year: 1,
            totalAmount: 1
          }
        }
      ])
    ]);

    return res.status(200).json({ roomStatusSummary, monthlyRevenue, unpaidRooms });
  } catch (error) {
    next(error);
  }
};