const { 
    Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient,
    MessagePayload, GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed,
    MessageButton, MessageAttachment, Permissions, TextInputComponent
  } = require('discord.js');
  const { client, db, dbTickets, settings } = require('../../index');
  const { createEmbed } = require('../../function/function/Embed');
  const checkCredits = require('../../function/function/checkCredits');
  const Config = require('../../config/prices');
  
  const { roomDB, loadRooms, saveRooms } = require('../../config/roomDatabase');
  loadRooms();
  
  function getReturnButton() {
    return new MessageActionRow().addComponents(
      new MessageButton()
        .setCustomId('ReturnToMainMenu')
        .setLabel('الرجوع للقائمة الرئيسية')
        .setStyle('DANGER')
    );
  }
  
  client.on('interactionCreate', async interaction => {
    if (!interaction.isSelectMenu()) return;
    
    if (interaction.customId === 'select_Buy') {
      const selectedValue = interaction.values[0]; 
      if (selectedValue === 'Buy_Privte_Room') {
        if (roomDB.userRooms[interaction.user.id]) {
          return interaction.reply({ content: 'أنت تمتلك روم بالفعل ولا يمكنك شراء روم آخر.', ephemeral: true });
        }
        const channelsInCategory = interaction.guild.channels.cache.filter(ch => ch.parentId === settings.Rooms.CeatogryPrivteRooms);
        if (channelsInCategory.size >= 10) {
          return interaction.reply({ content: 'عفواً، الرومات الخاصة غير متاحة حالياً.', ephemeral: true });
        }
        const tax = Math.floor(Config.PrivteRoom.Day7 * (20 / 19) + 1);
        const options = {
          title: `عملية شراء روم خاص 7 أيام`,
          image: null,
          color: settings.لون_الامبيد,
          description: `لأكمال عملية شراء الروم الخاص، يرجي نسخ الكود بالأسفل واتمام عملية التحويل\n\n\`\`\`#credit ${settings.BankID} ${tax}\`\`\``
        };
        const embed = createEmbed({
          interaction: interaction,
          title: options.title,
          image: options.image,
          color: options.color,
          description: options.description
        });
        await interaction.update({ embeds: [embed], components: [getReturnButton()] });
        const options2 = {
          price: Config.PrivteRoom.Day7,
          time: 60000,
          bank: settings.BankID,
          probot: settings.Probot,
        };
        const result = await checkCredits(interaction, options2.price, options2.time, options2.bank, options2.probot);
        if (result.success) {
          const DataTicket = await dbTickets.get(`Tickets_Support`);
          const ExitData = DataTicket?.find((t) => t.Ticket === interaction.channel.id);
          if (ExitData) {
            if (ExitData.Buys == null) {
              ExitData.Buys = "تم شراء روم خاص 7 أيام";
            }
            await dbTickets.set(`Tickets_Support`, DataTicket);
          }
          const button = new MessageActionRow().addComponents(
            new MessageButton()
              .setCustomId('PrivteRoomCreate')
              .setLabel('اضغط هنا لأكمال العملية')
              .setStyle('PRIMARY')
          );
          const currentEmbed = new MessageEmbed().setDescription(`**- تمت عملية الشراء بنجاح ✅\n\n اضغط على الزر بالأسفل لوضع اسم الروم الذي تريده وسيتم إنشاؤه**`);
          await interaction.editReply({ embeds: [currentEmbed], components: [button, getReturnButton()] });
          const Log = await interaction.guild.channels.cache.get(settings.Rooms.LogPrivteRooms);
          if (Log) {
            const logEmbed = createEmbed({
              interaction: interaction,
              title: `عملية شراء روم خاص ناجحة`,
              image: null,
              color: settings.لون_الامبيد,
              description: `
  - تم شراء روم خاص 7 أيام بنجاح، التفاصيل:
  - الشخص: ${interaction.user}
  - السعر: ${Config.PrivteRoom.Day7}
  - الوقت: <t:${Math.floor(Date.now() / 1000)}:R>
  `
            });
            await Log.send({ embeds: [logEmbed] });
          }
        } else {
          const currentEmbed = new MessageEmbed().setDescription(`لقد انتهى الوقت، لا تقم بالتحويل ${interaction.user}`);
          await interaction.editReply({ embeds: [currentEmbed], components: [getReturnButton()] });
        }
      }
    }
  });
  
  client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;
    if (interaction.customId === 'PrivteRoomCreate') {
      const PostModal = new Modal()
        .setCustomId('PostModalPrivteRoom')
        .setTitle('اتمام عملية شراء الروم الخاص');
      const NameRoom = new TextInputComponent()
        .setCustomId('NameRoom')
        .setLabel("حابب يكون اسم رومك اي؟")
        .setPlaceholder('اكتب اسم الروم هنا!')
        .setRequired(true)
        .setStyle('SHORT'); 
      const firstActionRow = new MessageActionRow().addComponents(NameRoom);
      PostModal.addComponents(firstActionRow);
      await interaction.showModal(PostModal);
    }
  });
  
  client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit()) return;
    if (interaction.customId === 'PostModalPrivteRoom') {
      if (roomDB.userRooms[interaction.user.id]) {
        return interaction.reply({ content: 'أنت تمتلك روم بالفعل ولا يمكنك شراء روم آخر.', ephemeral: true });
      }
      const channelsInCategory = interaction.guild.channels.cache.filter(ch => ch.parentId === settings.Rooms.CeatogryPrivteRooms);
      if (channelsInCategory.size >= 10) {
        return interaction.reply({ content: 'عفواً، الرومات الخاصة غير متاحة حالياً.', ephemeral: true });
      }
      const NameRoom = interaction.fields.getTextInputValue('NameRoom');
      const Channel = await interaction.guild.channels.create(`♢〢・${NameRoom}`, {
        type: 'GUILD_TEXT', 
        parent: settings.Rooms.CeatogryPrivteRooms, 
        permissionOverwrites: [
          { id: interaction.guild.roles.everyone.id, allow: 'VIEW_CHANNEL', deny: 'SEND_MESSAGES' }, 
          { id: interaction.user.id, allow: ['VIEW_CHANNEL', 'SEND_MESSAGES', 'ATTACH_FILES'] }
        ],
        rateLimitPerUser: 3600
      });
      roomDB.rooms.push({ 
        roomId: Channel.id,
        ownerId: interaction.user.id,
        creationTime: Date.now(),
        expirationTime: Date.now() + (7 * 24 * 60 * 60 * 1000),
        renameCount: 0,
        currentName: Channel.name
      });
      roomDB.userRooms[interaction.user.id] = Channel.id;
      saveRooms();
      const options2 = {
        title: `روم خاص جديد`,
        image: null,
        color: settings.لون_الامبيد,
        description: `
  - صاحب الروم: ${interaction.user}
  - وقت الإنشاء: <t:${Math.floor(Date.now()/1000)}:R>
  - وقت الانتهاء: <t:${Math.floor(Date.now()/1000) + (7 * 24 * 60 * 60)}:R>
  `
      };
      const embed2 = createEmbed({
        interaction: interaction,
        title: options2.title,
        image: options2.image,
        color: options2.color,
        description: options2.description
      });
      await Channel.send({ embeds: [embed2] });
      await Channel.send({ files: [settings.ServerInfo.line] });
      const options = {
        title: `تم اكتمال عملية شراء الروم الخاص بنجاح`,
        image: null,
        color: settings.لون_الامبيد,
        description: `- تمت عملية شرائك للروم الخاص بنجاح\n- الروم بتاعك جاهز يباشا ✅`
      };
      const embed = createEmbed({
        interaction: interaction,
        title: options.title,
        image: options.image,
        color: options.color,
        description: options.description
      });
      await interaction.update({ embeds: [embed], components: [getReturnButton()] });
      
      setTimeout(async () => {
        try {
          await Channel.delete('انتهت صلاحية الروم');
        } catch (error) {
          console.error(`خطأ في حذف الروم ${Channel.id}:`, error);
        }
        roomDB.rooms = roomDB.rooms.filter(r => r.roomId !== Channel.id);
        delete roomDB.userRooms[interaction.user.id];
        saveRooms();
      }, 7 * 24 * 60 * 60 * 1000);
    }
  });
  
  client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;
    if (interaction.customId === 'PrivteRoomRename') {
      const channel = interaction.channel;
      const room = roomDB.rooms.find(r => r.roomId === channel.id);
      if (!room) {
        return await interaction.reply({ content: 'لا يمكنك تغيير اسم هذا الروم.', ephemeral: true });
      }
      if (interaction.user.id !== room.ownerId && !interaction.member.roles.cache.has(settings.RoleCoOwner)) {
        return await interaction.reply({ content: 'ليس لديك صلاحية تغيير اسم الروم.', ephemeral: true });
      }
      const renameModal = new Modal()
        .setCustomId('RenameRoomModal')
        .setTitle('تغيير اسم الروم');
      const roomNameInput = new TextInputComponent()
        .setCustomId('NewRoomName')
        .setLabel('اكتب الاسم الجديد للروم')
        .setPlaceholder('اكتب الاسم هنا...')
        .setRequired(true)
        .setStyle('SHORT');
      const row = new MessageActionRow().addComponents(roomNameInput);
      renameModal.addComponents(row);
      await interaction.showModal(renameModal);
    }
  });
  
  client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit()) return;
    if (interaction.customId === 'RenameRoomModal') {
      const newName = interaction.fields.getTextInputValue('NewRoomName');
      const channel = interaction.channel;
      const room = roomDB.rooms.find(r => r.roomId === channel.id);
      if (!room) {
        return await interaction.reply({ content: 'لا يمكن تغيير اسم هذا الروم.', ephemeral: true });
      }
      if (interaction.user.id !== room.ownerId && !interaction.member.roles.cache.has(settings.CoOwnerRole)) {
        return await interaction.reply({ content: 'ليس لديك صلاحية تغيير اسم الروم.', ephemeral: true });
      }
      await channel.setName(`♢〢・${newName}`);
      room.currentName = channel.name;
      saveRooms();
      await interaction.reply({ content: `تم تغيير اسم الروم إلى: ${newName}`, ephemeral: true });
    }
  });
  
  client.on('messageCreate', async message => {
    if (message.author.bot) return;
    if (roomDB.rooms.some(r => r.roomId === message.channel.id)) {
      await message.channel.send({ files: [settings.ServerInfo.line] });
    }
  });
  