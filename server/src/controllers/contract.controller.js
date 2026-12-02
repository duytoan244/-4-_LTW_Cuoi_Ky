
import Contract from '../models/Contract.model.js';
import Room from '../models/Room.model.js';


export const createContract = async (req, res, next) => {
  try {
    const { roomId, tenantId, startDate, endDate, deposit, monthlyRent, electricPrice, waterPrice, serviceFee } = req.body;


    const existingActiveContract = await Contract.findOne({
      roomId,
      status: 'Hiệu lực'
    });

    if (existingActiveContract) {
      return res.status(400).json({
        message: 'Phòng này đang có hợp đồng còn hiệu lực, không thể tạo hợp đồng mới!'
      });
    }

 
    const newContract = await Contract.create({
      roomId,
      tenantId,
      startDate,
      endDate,
      deposit,
      monthlyRent,
      electricPrice,
      waterPrice,
      serviceFee,
      status: 'Hiệu lực'
    });

    await Room.findByIdAndUpdate(roomId, { status: 'Đang thuê' });

    return res.status(201).json({
      message: 'Tạo hợp đồng thành công và đã cập nhật trạng thái phòng.',
      data: newContract
    });
  } catch (error) {
    next(error);
  }
};


export const terminateContract = async (req, res, next) => {
  try {
    const { id } = req.params;
    const contract = await Contract.findById(id);

    if (!contract) {
      return res.status(404).json({ message: 'Không tìm thấy hợp đồng.' });
    }
    if (contract.status === 'Đã kết thúc') {
      return res.status(400).json({ message: 'Hợp đồng này đã kết thúc trước đó.' });
    }

    contract.status = 'Đã kết thúc';
    await contract.save();

   
    await Room.findByIdAndUpdate(contract.roomId, { status: 'Trống' });

    return res.status(200).json({
      message: 'Đã kết thúc hợp đồng và chuyển trạng thái phòng về Trống.',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};