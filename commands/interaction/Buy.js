const { MessageEmbed, MessageActionRow, MessageSelectMenu, MessageButton } = require('discord.js');
const { client, settings, dbTickets } = require('../../index');

function getBuyShopComponents(interaction) {
  const selectRow = new MessageActionRow().addComponents(
    new MessageSelectMenu()
      .setCustomId('select_Buy')
      .setPlaceholder(`حابب تشتري ايه ؟ ${interaction.user.displayName}`)
      .addOptions([
        { label: 'شراء رتبة', value: 'Buy_Role', description: " لـ شراء الرتب العامه", },
        {  label: "المنشورات المميزة", value: 'Buy_Post',
          description: "لـ شراء منشور مميز" },
        { label: 'شراء روم خاص', value: 'Buy_Privte_Room', description: " لـ شراء  روم خاص لعرض منتجاتك  " },
        { label: 'ازالة تحذيرات', value: 'Buy_Remove_Warn', description: " لـ شراء ازالة تحذير  " },
        { label: 'شراء اعلان منشن', value: 'Buy_Ads_Mention', description: "لـ شراء اعلان منشن لسيرفرك", },
        { label: 'شراء اعلان روم خاص', value: 'Buy_Ads_Room', description: "لـ شراء اعلان روم خاص لسيرفرك", }
      ])
  );

  const buttonRow = new MessageActionRow().addComponents(
    new MessageButton()
      .setCustomId('ReturnToMainMenu')
      .setLabel('الرجوع للقائمة الرئيسية')
      .setStyle('DANGER')
  );

  const embed = new MessageEmbed()
    .setColor(settings.لون_الامبيد)
    .setAuthor(interaction.guild.name, interaction.guild.iconURL({ dynamic: true }))
    .setFooter(interaction.guild.name, interaction.guild.iconURL({ dynamic: true }))
    .setDescription(`**تقدر تختار من هنا انت حابب تشتري ايه 🥰.**`);

  return { embeds: [embed], components: [selectRow, buttonRow] };
}

client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;
  
  // التعامل مع زر الشراء
  if (interaction.customId === 'BuyShop') {
    await interaction.deferReply({ ephemeral: true });

    // تحديث حالة الزر في قاعدة البيانات
    const ticketData = await dbTickets.get(`Tickets_Support`);
    const currentTicket = ticketData.find((t) => t.Ticket === interaction.channel.id);
    
    if (!currentTicket) {
      return await interaction.editReply({ content: '**التذكرة غير موجودة! | ❌**' });
    }

    if (currentTicket.BuyShopPressed) {
      return await interaction.editReply({ content: '**تم استخدام الزر مسبقًا | ❌**' });
    }

    currentTicket.BuyShopPressed = true;
    await dbTickets.set(`Tickets_Support`, ticketData);

    // تعطيل الزر وتحويله لرمادي
    const disabledButton = new MessageActionRow().addComponents(
      new MessageButton()
        .setCustomId('BuyShop')
        .setLabel('الشراء')
        .setStyle('SECONDARY')
        .setDisabled(true)
        .setEmoji(`🛒`)

    );

    await interaction.message.edit({ components: [disabledButton] }); // تحديث الرسالة الأصلية

    // إرسال قائمة الشراء
    const payload = getBuyShopComponents(interaction);
    await interaction.channel.send(payload);
    await interaction.deleteReply(); // حذف الرد المؤقت
  }
});

module.exports = { getBuyShopComponents };
