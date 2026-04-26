const { 
  Intents, Collection, Client, GuildMember, MessageActionRow, WebhookClient,
  MessagePayload, GatewayIntentBits, MessageSelectMenu, Modal, MessageEmbed,
  MessageButton, MessageAttachment, Permissions, TextInputComponent
} = require('discord.js');
const { client, db, dbTickets, settings } = require('../../index');
const { createEmbed } = require('../../function/function/Embed');
const checkCredits = require('../../function/function/checkCredits');
const Config = require('../../config/prices');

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
    if (selectedValue === 'Buy_Ads_Mention') {
      const cancelRow = new MessageActionRow().addComponents(
        new MessageButton()
          .setCustomId('ReturnToMainMenu')
          .setLabel('الرجوع للقائمة الرئيسية')
          .setStyle('DANGER')
      );
      const subMenuRow = new MessageActionRow().addComponents(
        new MessageSelectMenu()
          .setCustomId('AdsBuy')
          .setPlaceholder(`اختار نوع المنشن الي عاوز تشتريه ${interaction.user.displayName}`)
          .addOptions([
            { label: 'منشن هير', value: 'MentionHereAds' },
            { label: 'منشن ايفري', value: 'MentionEveryAds' },
            { label: 'بدون منشن', value: 'NoMentionAds' }
          ])
      );
      const currentEmbed = interaction.message.embeds[0]
        ? new MessageEmbed(interaction.message.embeds[0])
        : new MessageEmbed();
      currentEmbed.setDescription(`اختار نوع المنشن الي عاوز تشتريه 😊`);
      await interaction.update({ embeds: [currentEmbed], components: [subMenuRow, cancelRow] });
    }
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isSelectMenu()) return;
  if (interaction.customId === 'AdsBuy') {
    const selectedValue = interaction.values[0];
    if (selectedValue === 'MentionHereAds') {
      let tax = Math.floor(Config.ads.here * (20 / 19) + 1);
      const options = {
        TitleEm: `عملية شراء اعلان منشن هير`,
        ImageEm: null,
        colorEm: settings.لون_الامبيد,
        description: `لأكمال عملية شراء الاعلان , يرجي نسخ الكود بالأسفل واتمام عملية التحويل\n\n\`\`\`#credit ${settings.BankID} ${tax}\`\`\``
      };
      const embed = createEmbed({
        interaction: interaction,
        title: options.TitleEm,
        image: options.ImageEm,
        color: options.colorEm,
        description: options.description
      });
      await interaction.update({ embeds: [embed], components: [getReturnButton()] });
      const options2 = {
        price: Config.ads.here,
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
            ExitData.Buys = ["تم شراء اعلان هير"];
          } else {
            ExitData.Buys += "تم شراء اعلان هير";
          }
          await dbTickets.set(`Tickets_Support`, DataTicket);
        }
        const buttonRow = new MessageActionRow().addComponents(
          new MessageButton()
            .setCustomId('adshere')
            .setLabel(`اضغط هنا لنشر اعلانك`)
            .setStyle('PRIMARY')
        );
        const currentEmbed = interaction.message.embeds[0]
          ? new MessageEmbed(interaction.message.embeds[0])
          : new MessageEmbed();
        currentEmbed.setDescription(`**- تمت عملية الشراء بنجاح ✅\n\n اضغط علي الزر بالأسفل وضع اعلانك لكي يتم نشره**`);
        await interaction.editReply({ embeds: [currentEmbed], components: [buttonRow, getReturnButton()] });
        const Log = await interaction.guild.channels.cache.get(settings.Rooms.LogPosts);
        if (Log) {
          const logEmbed = createEmbed({
            interaction: interaction,
            title: `عملية شراء اعلان ناجحة`,
            image: null,
            color: settings.لون_الامبيد,
            description: `
- تم عملية شراء اعلان منشن هير بنجاح , التفاصيل : 
- الشخص : ${interaction.user}
- السعر : ${Config.ads.here}
- الوقت : <t:${Math.floor(Date.now() / 1000)}:R>
`
          });
          await Log.send({ embeds: [logEmbed] });
        }
      } else {
        const currentEmbed = interaction.message.embeds[0]
          ? new MessageEmbed(interaction.message.embeds[0])
          : new MessageEmbed();
        currentEmbed.setDescription(`لقد انتهى الوقت، لا تقم بالتحويل ${interaction.user}`);
        await interaction.editReply({ embeds: [currentEmbed], components: [getReturnButton()] });
      }
    } else if (selectedValue === 'MentionEveryAds') {
      let tax = Math.floor(Config.ads.every * (20 / 19) + 1);
      const options3 = {
        TitleEm: `عملية شراء اعلان منشن ايفري`,
        ImageEm: null,
        colorEm: settings.لون_الامبيد,
        DesEm: `لأكمال عملية شراء اعلان منشن ايفري , يرجي نسخ الكود بالأسفل واتمام عملية التحويل\n\n\`\`\`#credit ${settings.BankID} ${tax}\`\`\``
      };
      const embed2 = createEmbed({
        interaction: interaction,
        title: options3.TitleEm,
        image: options3.ImageEm,
        color: options3.colorEm,
        description: options3.DesEm
      });
      await interaction.update({ embeds: [embed2], components: [getReturnButton()] });
      const options2 = {
        price: Config.ads.every,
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
            ExitData.Buys = "تم شراء اعلان ايفري";
          }
          await dbTickets.set(`Tickets_Support`, DataTicket);
        }
        const buttonRow = new MessageActionRow().addComponents(
          new MessageButton()
            .setCustomId('adsevery')
            .setLabel(`اضغط هنا لنشر اعلانك`)
            .setStyle('PRIMARY')
        );
        const currentEmbed = interaction.message.embeds[0]
          ? new MessageEmbed(interaction.message.embeds[0])
          : new MessageEmbed();
        currentEmbed.setDescription(`**- تمت عملية الشراء بنجاح ✅\n\n اضغط علي الزر بالأسفل وضع اعلانك لكي يتم نشره**`);
        await interaction.editReply({ embeds: [currentEmbed], components: [buttonRow, getReturnButton()] });
        const Log = await interaction.guild.channels.cache.get(settings.Rooms.LogPosts);
        if (Log) {
          const logEmbed = createEmbed({
            interaction: interaction,
            title: `عملية شراء اعلان ناجحة`,
            image: null,
            color: settings.لون_الامبيد,
            description: `
- تم عملية شراء اعلان منشن ايفري بنجاح , التفاصيل : 
- الشخص : ${interaction.user}
- السعر : ${Config.ads.every}
- الوقت : <t:${Math.floor(Date.now() / 1000)}:R>
`
          });
          await Log.send({ embeds: [logEmbed] });
        }
      } else {
        const currentEmbed = interaction.message.embeds[0]
          ? new MessageEmbed(interaction.message.embeds[0])
          : new MessageEmbed();
        currentEmbed.setDescription(`لقد انتهى الوقت، لا تقم بالتحويل ${interaction.user}`);
        await interaction.editReply({ embeds: [currentEmbed], components: [getReturnButton()] });
      }
    } else if (selectedValue === 'NoMentionAds') {
      let tax = Math.floor(Config.ads.noMention * (20 / 19) + 1);
      const options = {
        TitleEm: `عملية شراء اعلان بدون منشن`,
        ImageEm: null,
        colorEm: settings.لون_الامبيد,
        description: `لأكمال عملية شراء الاعلان , يرجي نسخ الكود بالأسفل واتمام عملية التحويل\n\n\`\`\`#credit ${settings.BankID} ${tax}\`\`\``
      };
      const embed = createEmbed({
        interaction: interaction,
        title: options.TitleEm,
        image: options.ImageEm,
        color: options.colorEm,
        description: options.description
      });
      await interaction.update({ embeds: [embed], components: [getReturnButton()] });
      const options2 = {
        price: Config.ads.here,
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
            ExitData.Buys = "تم شراء اعلان بدون منشن";
          } else {
            ExitData.Buys += "تم شراء اعلان بدون منشن";
          }
          await dbTickets.set(`Tickets_Support`, DataTicket);
        }
        const buttonRow = new MessageActionRow().addComponents(
          new MessageButton()
            .setCustomId('adsNoMention')
            .setLabel(`اضغط هنا لنشر اعلانك`)
            .setStyle('PRIMARY')
        );
        const currentEmbed = interaction.message.embeds[0]
          ? new MessageEmbed(interaction.message.embeds[0])
          : new MessageEmbed();
        currentEmbed.setDescription(`**- تمت عملية الشراء بنجاح ✅\n\n اضغط علي الزر بالأسفل وضع اعلانك بدون منشن لكي يتم نشره**`);
        await interaction.editReply({ embeds: [currentEmbed], components: [buttonRow, getReturnButton()] });
        const Log = await interaction.guild.channels.cache.get(settings.Rooms.LogPosts);
        if (Log) {
          const logEmbed = createEmbed({
            interaction: interaction,
            title: `عملية شراء اعلان ناجحة`,
            image: null,
            color: settings.لون_الامبيد,
            description: `
- تم عملية شراء اعلان بدون منشن بنجاح , التفاصيل : 
- الشخص : ${interaction.user}
- السعر : ${Config.ads.here}
- الوقت : <t:${Math.floor(Date.now() / 1000)}:R>
`
          });
          await Log.send({ embeds: [logEmbed] });
        }
      } else {
        const currentEmbed = interaction.message.embeds[0]
          ? new MessageEmbed(interaction.message.embeds[0])
          : new MessageEmbed();
        currentEmbed.setDescription(`لقد انتهى الوقت، لا تقم بالتحويل ${interaction.user}`);
        await interaction.editReply({ embeds: [currentEmbed], components: [getReturnButton()] });
      }
    }
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;
  if (interaction.customId === 'ReturnToMainMenu') {
    const mainMenu = new MessageActionRow().addComponents(
      new MessageSelectMenu()
        .setCustomId('select_Buy')
        .setPlaceholder('اختر العملية')
        .addOptions([
          { label: 'شراء إعلان', value: 'Buy_Ads_Rention' }
        ])
    );
    await interaction.update({ content: 'القائمة الرئيسية:', embeds: [], components: [mainMenu] });
  }
  if (interaction.customId === 'adshere') {
    const PostModal = new Modal()
      .setCustomId('adsModalHere')
      .setTitle('اتمام عملية نشر اعلانك');
    const ThePost = new TextInputComponent()
      .setCustomId('ThePost')
      .setLabel("ما هو اعلانك ؟")
      .setPlaceholder('قم بوضع اعلانك دون وضع المنشن !')
      .setRequired(true)
      .setStyle('PARAGRAPH');
    const row = new MessageActionRow().addComponents(ThePost);
    PostModal.addComponents(row);
    await interaction.showModal(PostModal);
  } else if (interaction.customId === 'adsevery') {
    const PostModal = new Modal()
      .setCustomId('adsModalEvery')
      .setTitle('اتمام عملية نشر اعلانك');
    const ThePost = new TextInputComponent()
      .setCustomId('ThePost')
      .setLabel("ما هو اعلانك ؟")
      .setPlaceholder('قم بوضع اعلانك دون وضع المنشن !')
      .setRequired(true)
      .setStyle('PARAGRAPH');
    const row = new MessageActionRow().addComponents(ThePost);
    PostModal.addComponents(row);
    await interaction.showModal(PostModal);
  } else if (interaction.customId === 'adsNoMention') {
    const PostModal = new Modal()
      .setCustomId('adsModalNoMention')
      .setTitle('اتمام عملية نشر اعلانك بدون منشن');
    const ThePost = new TextInputComponent()
      .setCustomId('ThePost')
      .setLabel("ما هو اعلانك ؟")
      .setPlaceholder('قم بوضع اعلانك بدون منشن !')
      .setRequired(true)
      .setStyle('PARAGRAPH');
    const row = new MessageActionRow().addComponents(ThePost);
    PostModal.addComponents(row);
    await interaction.showModal(PostModal);
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isModalSubmit()) return;
  if (interaction.customId === 'adsModalHere') {
    const RoomAds = await interaction.guild.channels.cache.get(settings.Rooms.RoomAds);
    const ThePost = interaction.fields.getTextInputValue('ThePost');
    if (ThePost.includes(`@here`) || ThePost.includes(`@everyone`)) {
      return await interaction.reply({ content: `ضع اعلانك مرة اخرى ولكن بدون منشن !`, ephemeral: true });
    }
    await RoomAds.send({ content: `${ThePost}\n@here` });
    await RoomAds.send({ content: `**الاعلان دا مدفوع ونخلي مسؤليتنا من اي شي يصير بينكم**` });
    await RoomAds.send({ files: [settings.ServerInfo.line] });
    const options = {
      title: 'تم اكتمال عملية شراء اعلانك',
      image: null,
      color: settings.لون_الامبيد,
      description: `- تمت عملية شرائك لأعلان هير بنجاح\n- اعلانك نزل في روم اعلانات المنشن ✅`
    };
    const embed = createEmbed({
      interaction: interaction,
      title: options.title,
      image: options.image,
      color: options.color,
      description: options.description
    });
    await interaction.update({ embeds: [embed], components: [getReturnButton()] });
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isModalSubmit()) return;
  if (interaction.customId === 'adsModalEvery') {
    const RoomAds = await interaction.guild.channels.cache.get(settings.Rooms.RoomAds);
    const ThePost = interaction.fields.getTextInputValue('ThePost');
    if (ThePost.includes(`@here`) || ThePost.includes(`@everyone`)) {
      return await interaction.reply({ content: `ضع اعلانك مرة اخرى ولكن بدون منشن !`, ephemeral: true });
    }
    await RoomAds.send({ content: `${ThePost}\n@everyone` });
    await RoomAds.send({ content: `**الاعلان دا مدفوع ونخلي مسؤليتنا من اي شي يصير بينكم**` });
    await RoomAds.send({ files: [settings.ServerInfo.line] });
    const options = {
      title: 'تم اكتمال عملية شراء اعلانك',
      image: null,
      color: settings.لون_الامبيد,
      description: `- تمت عملية شرائك لأعلان ايفري بنجاح\n- اعلانك نزل في روم اعلانات المنشن ✅`
    };
    const embed = createEmbed({
      interaction: interaction,
      title: options.title,
      image: options.image,
      color: options.color,
      description: options.description
    });
    await interaction.update({ embeds: [embed], components: [getReturnButton()] });
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isModalSubmit()) return;
  if (interaction.customId === 'adsModalNoMention') {
    const RoomAds = await interaction.guild.channels.cache.get(settings.Rooms.RoomAds);
    const ThePost = interaction.fields.getTextInputValue('ThePost');
    if (ThePost.includes(`@here`) || ThePost.includes(`@everyone`)) {
      return await interaction.reply({ content: `ضع اعلانك مرة اخرى ولكن بدون منشن !`, ephemeral: true });
    }
    await RoomAds.send({ content: `${ThePost}` });
    await RoomAds.send({ content: `**الاعلان دا مدفوع ونخلي مسؤليتنا من اي شي يصير بينكم**` });
    await RoomAds.send({ files: [settings.ServerInfo.line] });
    const options = {
      title: 'تم اكتمال عملية شراء اعلانك',
      image: null,
      color: settings.لون_الامبيد,
      description: `- تمت عملية شرائك لأعلان بدون منشن بنجاح\n- اعلانك نزل في روم اعلانات المنشن ✅`
    };
    const embed = createEmbed({
      interaction: interaction,
      title: options.title,
      image: options.image,
      color: options.color,
      description: options.description
    });
    await interaction.update({ embeds: [embed], components: [getReturnButton()] });
  }
});
