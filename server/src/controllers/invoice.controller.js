import Invoice from '../models/Invoice.model.js';
import Contract from '../models/Contract.model.js';
import Room from '../models/Room.model.js';


export const createBulkInvoices = async (req, res, next) => {
  try {
    const { month, year, records } = req.body;
    const errors = [];
    const docsToInsert = [];

    for (const row of records) {
      if (row.newElectric < row.oldElectric || row.newWater < row.oldWater) {
        errors.push({ roomId: row.roomId, message: 'Chỉ số mới không được nhỏ hơn chỉ số cũ!' });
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
        month: Number(month),
        year: Number(year),
        oldElectric: row.oldElectric,
        newElectric: row.newElectric,
        electricPrice: row.electricPrice,
        oldWater: row.oldWater,
        newWater: row.newWater,
        waterPrice: row.waterPrice,
        roomRent: row.monthlyRent,
        serviceFee: row.serviceFee || 0,
        totalAmount
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Dữ liệu chỉ số chưa hợp lệ.', errors });
    }

    const createdInvoices = [];
    const rowErrors = [];

    for (const item of items) {
    const existed = await Invoice.findOne({
      roomId: item.roomId,
      month,
      year,
    });

    if (existed) {
      rowErrors.push({
        roomId: item.roomId,
        message: `Phòng đã có hóa đơn tháng ${month}/${year}`,
    });
    continue; 
    }

    const newInvoice = await Invoice.create({ ...item, month, year });
    createdInvoices.push(newInvoice);
  }

    const created = await Invoice.insertMany(docsToInsert);

   
    await Promise.all(
      records.map((r) =>
        Room.findByIdAndUpdate(r.roomId, {
          lastElectricIndex: r.newElectric,
          lastWaterIndex: r.newWater
        })
      )
    );

    return res.status(201).json({ message: 'Phát hành hóa đơn hàng loạt thành công.', data: created });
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