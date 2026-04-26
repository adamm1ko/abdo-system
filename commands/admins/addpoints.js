const { Client, MessageEmbed, MessageActionRow, MessageSelectMenu } = require('discord.js');
const { client, settings } = require('../../index');
const fs = require('fs');
const path = require('path');

client.on('messageCreate', async message => {
  if (message.author.bot) return;

  if (!message.content.startsWith(`${settings.prefix}add`)) return;

  if (!message.member.roles.cache.has(settings.RoleCoOwner)) {
    return message.reply("❌ ليس لديك الصلاحيات لاستخدام هذا الأمر.");
  }

  const args = message.content.split(" ");
  const mentionedUser = message.mentions.users.first();
  const pointsToAdd = parseInt(args[2]);

  if (!mentionedUser || isNaN(pointsToAdd) || pointsToAdd <= 0) {
    return message.reply("❌ يجب منشن الشخص ثم كتابة عدد النقاط المراد إضافتها.");
  }

  const row = new MessageActionRow().addComponents(
    new MessageSelectMenu()
      .setCustomId('selectType')
      .setPlaceholder('اختر نوع النقاط')
      .addOptions([
        {
          label: 'تحذير',
          description: 'إضافة نقاط تحذير',
          value: 'warn'
        },
        {
          label: 'تكت',
          description: 'إضافة نقاط تكت',
          value: 'point'
        }
      ])
  );

  const embed = new MessageEmbed()
    .setTitle('اختيار نوع النقاط')
    .setDescription(`اختر نوع النقاط التي تريد إضافتها لـ ${mentionedUser} بمقدار ${pointsToAdd} نقطة`);

  const selectMessage = await message.reply({ embeds: [embed], components: [row] });

  const filter = i => i.customId === 'selectType' && i.user.id === message.author.id;
  const collector = selectMessage.createMessageComponentCollector({ filter, time: 15000, max: 1 });

  collector.on('collect', async interaction => {
    await interaction.deferUpdate();
    const selectedValue = interaction.values[0];

    const filePath = path.join(__dirname, '../../database/Points.json');
    let fileData;
    try {
      fileData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (err) {
      fileData = { Points_Staff: [] };
    }

    if (!fileData.Points_Staff) {
      fileData.Points_Staff = [];
    }

    let userRecord = fileData.Points_Staff.find(record => record.userid === mentionedUser.id);
    if (!userRecord) {
      userRecord = {
        userid: mentionedUser.id,
        point: 0,
        Warn: 0
      };
      fileData.Points_Staff.push(userRecord);
    }

    if (selectedValue === 'warn') {
      userRecord.Warn += pointsToAdd;
    } else if (selectedValue === 'point') {
      userRecord.point += pointsToAdd;
    }

    fs.writeFileSync(filePath, JSON.stringify(fileData, null, 2), 'utf8');

    const responseEmbed = new MessageEmbed()
      .setTitle('✅ dn added points  ')
      .setDescription(`تمت إضافة **${pointsToAdd}** نقطة من نوع **${selectedValue === 'warn' ? 'تحذير' : 'تكت'}** لـ ${mentionedUser}`);

    await selectMessage.edit({ embeds: [responseEmbed], components: [] });
  });

  collector.on('end', collected => {
    if (collected.size === 0) {
      selectMessage.edit({ content: 'لم يتم اختيار نوع النقاط في الوقت المحدد.', components: [] });
    }
  });
});
